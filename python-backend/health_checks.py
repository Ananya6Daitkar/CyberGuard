"""
Health Check Module for Python Backend

Provides comprehensive health monitoring for production deployment,
including system resources, ML models, and external dependencies.
"""

import os
import psutil
import logging
import time
import smtplib
from pathlib import Path
from typing import Dict, Any, List, Optional
from datetime import datetime, timedelta
import joblib
import pandas as pd
from email.mime.text import MIMEText

logger = logging.getLogger(__name__)


class HealthChecker:
    """Comprehensive health checking for production deployment."""
    
    def __init__(self, config=None):
        self.config = config
        self.last_check_time = None
        self.check_results = {}
        
    def run_all_checks(self) -> Dict[str, Any]:
        """Run all health checks and return comprehensive status."""
        start_time = time.time()
        
        checks = {
            'timestamp': datetime.utcnow().isoformat(),
            'overall_status': 'healthy',
            'checks': {},
            'metrics': {},
            'duration_ms': 0
        }
        
        # Individual health checks
        check_functions = [
            ('ml_models', self.check_ml_models),
            ('data_files', self.check_data_files),
            ('disk_space', self.check_disk_space),
            ('memory_usage', self.check_memory_usage),
            ('cpu_usage', self.check_cpu_usage),
            ('email_config', self.check_email_config),
            ('file_permissions', self.check_file_permissions),
            ('network_connectivity', self.check_network_connectivity)
        ]
        
        failed_checks = []
        
        for check_name, check_function in check_functions:
            try:
                result = check_function()
                checks['checks'][check_name] = result
                
                if not result.get('healthy', False):
                    failed_checks.append(check_name)
                    
            except Exception as e:
                logger.error(f"Health check '{check_name}' failed with exception: {e}")
                checks['checks'][check_name] = {
                    'healthy': False,
                    'status': 'error',
                    'message': f"Check failed: {str(e)}",
                    'error': str(e)
                }
                failed_checks.append(check_name)
        
        # Determine overall status
        if failed_checks:
            if len(failed_checks) >= len(check_functions) / 2:
                checks['overall_status'] = 'unhealthy'
            else:
                checks['overall_status'] = 'degraded'
            checks['failed_checks'] = failed_checks
        
        # Add system metrics
        checks['metrics'] = self.get_system_metrics()
        
        # Calculate duration
        checks['duration_ms'] = round((time.time() - start_time) * 1000, 2)
        
        self.last_check_time = datetime.utcnow()
        self.check_results = checks
        
        return checks
    
    def check_ml_models(self) -> Dict[str, Any]:
        """Check ML model availability and integrity."""
        try:
            models_path = getattr(self.config, 'MODELS_PATH', './models')
            
            required_models = [
                'withdrawal_predictor_xgb.joblib',
                'hotspot_clusterer.joblib',
                'model_feature_columns.joblib',
                'label_encoder.joblib'
            ]
            
            missing_models = []
            corrupted_models = []
            model_sizes = {}
            
            for model_file in required_models:
                model_path = os.path.join(models_path, model_file)
                
                if not os.path.exists(model_path):
                    missing_models.append(model_file)
                    continue
                
                try:
                    # Test model loading
                    model = joblib.load(model_path)
                    model_sizes[model_file] = os.path.getsize(model_path)
                except Exception as e:
                    corrupted_models.append(f"{model_file}: {str(e)}")
            
            healthy = len(missing_models) == 0 and len(corrupted_models) == 0
            
            return {
                'healthy': healthy,
                'status': 'loaded' if healthy else 'failed',
                'message': 'All ML models loaded successfully' if healthy else 'Some ML models are missing or corrupted',
                'details': {
                    'required_models': len(required_models),
                    'loaded_models': len(required_models) - len(missing_models) - len(corrupted_models),
                    'missing_models': missing_models,
                    'corrupted_models': corrupted_models,
                    'model_sizes': model_sizes
                }
            }
            
        except Exception as e:
            return {
                'healthy': False,
                'status': 'error',
                'message': f'ML model check failed: {str(e)}',
                'error': str(e)
            }
    
    def check_data_files(self) -> Dict[str, Any]:
        """Check data file availability and integrity."""
        try:
            data_path = getattr(self.config, 'DATA_PATH', '../data')
            
            required_files = [
                'cybercrime_complaints.csv',
                'cybercrime_complaints_complex.csv'
            ]
            
            missing_files = []
            file_stats = {}
            total_rows = 0
            
            for data_file in required_files:
                file_path = os.path.join(data_path, data_file)
                
                if not os.path.exists(file_path):
                    missing_files.append(data_file)
                    continue
                
                try:
                    # Check file stats
                    stat = os.stat(file_path)
                    file_size = stat.st_size
                    modified_time = datetime.fromtimestamp(stat.st_mtime)
                    
                    # Test CSV loading
                    df = pd.read_csv(file_path, nrows=10)  # Just check first 10 rows
                    row_count = len(pd.read_csv(file_path))
                    
                    file_stats[data_file] = {
                        'size_bytes': file_size,
                        'size_mb': round(file_size / (1024 * 1024), 2),
                        'rows': row_count,
                        'columns': len(df.columns),
                        'last_modified': modified_time.isoformat()
                    }
                    
                    total_rows += row_count
                    
                except Exception as e:
                    file_stats[data_file] = {'error': str(e)}
            
            healthy = len(missing_files) == 0 and total_rows > 0
            
            return {
                'healthy': healthy,
                'status': 'loaded' if healthy else 'failed',
                'message': f'Data files loaded successfully ({total_rows} total rows)' if healthy else 'Some data files are missing or corrupted',
                'details': {
                    'required_files': len(required_files),
                    'available_files': len(required_files) - len(missing_files),
                    'missing_files': missing_files,
                    'file_stats': file_stats,
                    'total_rows': total_rows
                }
            }
            
        except Exception as e:
            return {
                'healthy': False,
                'status': 'error',
                'message': f'Data file check failed: {str(e)}',
                'error': str(e)
            }
    
    def check_disk_space(self) -> Dict[str, Any]:
        """Check available disk space."""
        try:
            # Check root filesystem
            disk_usage = psutil.disk_usage('/')
            
            free_gb = disk_usage.free / (1024**3)
            total_gb = disk_usage.total / (1024**3)
            used_percent = (disk_usage.used / disk_usage.total) * 100
            
            # Consider healthy if more than 1GB free and less than 90% used
            healthy = free_gb > 1.0 and used_percent < 90
            
            status = 'healthy' if healthy else ('warning' if used_percent < 95 else 'critical')
            
            return {
                'healthy': healthy,
                'status': status,
                'message': f'Disk usage: {used_percent:.1f}% ({free_gb:.1f}GB free)',
                'details': {
                    'total_gb': round(total_gb, 2),
                    'used_gb': round((disk_usage.used / (1024**3)), 2),
                    'free_gb': round(free_gb, 2),
                    'used_percent': round(used_percent, 1)
                }
            }
            
        except Exception as e:
            return {
                'healthy': False,
                'status': 'error',
                'message': f'Disk space check failed: {str(e)}',
                'error': str(e)
            }
    
    def check_memory_usage(self) -> Dict[str, Any]:
        """Check system memory usage."""
        try:
            memory = psutil.virtual_memory()
            
            used_percent = memory.percent
            available_gb = memory.available / (1024**3)
            
            # Consider healthy if less than 85% used and more than 0.5GB available
            healthy = used_percent < 85 and available_gb > 0.5
            
            status = 'healthy' if healthy else ('warning' if used_percent < 95 else 'critical')
            
            return {
                'healthy': healthy,
                'status': status,
                'message': f'Memory usage: {used_percent:.1f}% ({available_gb:.1f}GB available)',
                'details': {
                    'total_gb': round(memory.total / (1024**3), 2),
                    'used_gb': round(memory.used / (1024**3), 2),
                    'available_gb': round(available_gb, 2),
                    'used_percent': round(used_percent, 1),
                    'cached_gb': round(memory.cached / (1024**3), 2) if hasattr(memory, 'cached') else 0
                }
            }
            
        except Exception as e:
            return {
                'healthy': False,
                'status': 'error',
                'message': f'Memory check failed: {str(e)}',
                'error': str(e)
            }
    
    def check_cpu_usage(self) -> Dict[str, Any]:
        """Check CPU usage."""
        try:
            # Get CPU usage over 1 second interval
            cpu_percent = psutil.cpu_percent(interval=1)
            cpu_count = psutil.cpu_count()
            load_avg = os.getloadavg() if hasattr(os, 'getloadavg') else (0, 0, 0)
            
            # Consider healthy if CPU usage < 80%
            healthy = cpu_percent < 80
            
            status = 'healthy' if healthy else ('warning' if cpu_percent < 95 else 'critical')
            
            return {
                'healthy': healthy,
                'status': status,
                'message': f'CPU usage: {cpu_percent:.1f}%',
                'details': {
                    'cpu_percent': round(cpu_percent, 1),
                    'cpu_count': cpu_count,
                    'load_avg_1m': round(load_avg[0], 2),
                    'load_avg_5m': round(load_avg[1], 2),
                    'load_avg_15m': round(load_avg[2], 2)
                }
            }
            
        except Exception as e:
            return {
                'healthy': False,
                'status': 'error',
                'message': f'CPU check failed: {str(e)}',
                'error': str(e)
            }
    
    def check_email_config(self) -> Dict[str, Any]:
        """Check email configuration."""
        try:
            if not self.config:
                return {
                    'healthy': True,
                    'status': 'not_configured',
                    'message': 'Email not configured'
                }
            
            email_user = getattr(self.config, 'EMAIL_USER', None)
            email_password = getattr(self.config, 'EMAIL_PASSWORD', None)
            email_host = getattr(self.config, 'EMAIL_HOST', 'smtp.gmail.com')
            email_port = getattr(self.config, 'EMAIL_PORT', 587)
            
            if not email_user or not email_password:
                return {
                    'healthy': True,
                    'status': 'not_configured',
                    'message': 'Email credentials not configured'
                }
            
            # Test SMTP connection (without sending email)
            try:
                server = smtplib.SMTP(email_host, email_port, timeout=10)
                server.starttls()
                server.login(email_user, email_password)
                server.quit()
                
                return {
                    'healthy': True,
                    'status': 'configured',
                    'message': 'Email configuration valid',
                    'details': {
                        'host': email_host,
                        'port': email_port,
                        'user': email_user[:3] + '***' + email_user[-10:] if len(email_user) > 13 else '***'
                    }
                }
                
            except smtplib.SMTPAuthenticationError:
                return {
                    'healthy': False,
                    'status': 'auth_failed',
                    'message': 'Email authentication failed'
                }
            except Exception as e:
                return {
                    'healthy': False,
                    'status': 'connection_failed',
                    'message': f'Email connection failed: {str(e)}'
                }
                
        except Exception as e:
            return {
                'healthy': False,
                'status': 'error',
                'message': f'Email check failed: {str(e)}',
                'error': str(e)
            }
    
    def check_file_permissions(self) -> Dict[str, Any]:
        """Check file and directory permissions."""
        try:
            paths_to_check = []
            
            if self.config:
                data_path = getattr(self.config, 'DATA_PATH', '../data')
                models_path = getattr(self.config, 'MODELS_PATH', './models')
                log_file = getattr(self.config, 'LOG_FILE', '/var/log/python-backend/app.log')
                
                paths_to_check = [
                    ('data_directory', data_path, 'read'),
                    ('models_directory', models_path, 'read'),
                    ('log_file', str(Path(log_file).parent), 'write')
                ]
            
            permission_issues = []
            
            for name, path, access_type in paths_to_check:
                if not os.path.exists(path):
                    permission_issues.append(f"{name}: Path does not exist ({path})")
                    continue
                
                if access_type == 'read' and not os.access(path, os.R_OK):
                    permission_issues.append(f"{name}: No read permission ({path})")
                elif access_type == 'write' and not os.access(path, os.W_OK):
                    permission_issues.append(f"{name}: No write permission ({path})")
            
            healthy = len(permission_issues) == 0
            
            return {
                'healthy': healthy,
                'status': 'ok' if healthy else 'permission_denied',
                'message': 'All file permissions OK' if healthy else f'{len(permission_issues)} permission issues found',
                'details': {
                    'checked_paths': len(paths_to_check),
                    'permission_issues': permission_issues
                }
            }
            
        except Exception as e:
            return {
                'healthy': False,
                'status': 'error',
                'message': f'Permission check failed: {str(e)}',
                'error': str(e)
            }
    
    def check_network_connectivity(self) -> Dict[str, Any]:
        """Check network connectivity to external services."""
        try:
            import socket
            import urllib.request
            
            connectivity_tests = [
                ('dns_resolution', 'google.com', 'DNS resolution'),
                ('http_connectivity', 'https://httpbin.org/status/200', 'HTTP connectivity'),
                ('geocoding_api', 'https://nominatim.openstreetmap.org', 'Geocoding API')
            ]
            
            failed_tests = []
            
            for test_name, target, description in connectivity_tests:
                try:
                    if test_name == 'dns_resolution':
                        socket.gethostbyname(target)
                    else:
                        urllib.request.urlopen(target, timeout=10)
                except Exception as e:
                    failed_tests.append(f"{description}: {str(e)}")
            
            healthy = len(failed_tests) == 0
            
            return {
                'healthy': healthy,
                'status': 'connected' if healthy else 'connectivity_issues',
                'message': 'Network connectivity OK' if healthy else f'{len(failed_tests)} connectivity issues',
                'details': {
                    'tests_run': len(connectivity_tests),
                    'failed_tests': failed_tests
                }
            }
            
        except Exception as e:
            return {
                'healthy': False,
                'status': 'error',
                'message': f'Network check failed: {str(e)}',
                'error': str(e)
            }
    
    def get_system_metrics(self) -> Dict[str, Any]:
        """Get current system metrics."""
        try:
            return {
                'uptime_seconds': time.time() - psutil.boot_time(),
                'process_count': len(psutil.pids()),
                'boot_time': datetime.fromtimestamp(psutil.boot_time()).isoformat(),
                'python_version': f"{psutil.version_info.major}.{psutil.version_info.minor}.{psutil.version_info.micro}",
                'platform': os.uname().sysname if hasattr(os, 'uname') else 'unknown'
            }
        except Exception as e:
            logger.warning(f"Could not collect system metrics: {e}")
            return {}
    
    def get_last_check_results(self) -> Optional[Dict[str, Any]]:
        """Get results from the last health check."""
        return self.check_results
    
    def is_healthy(self) -> bool:
        """Check if the last health check passed."""
        if not self.check_results:
            return False
        return self.check_results.get('overall_status') == 'healthy'


# Global health checker instance
health_checker = HealthChecker()


def run_health_checks(config=None) -> Dict[str, Any]:
    """Run all health checks and return results."""
    if config:
        health_checker.config = config
    return health_checker.run_all_checks()


def get_health_status() -> Dict[str, Any]:
    """Get current health status."""
    results = health_checker.get_last_check_results()
    if not results:
        # Run checks if none have been run
        results = health_checker.run_all_checks()
    
    return {
        'status': results.get('overall_status', 'unknown'),
        'timestamp': results.get('timestamp'),
        'healthy': results.get('overall_status') == 'healthy',
        'summary': {
            'total_checks': len(results.get('checks', {})),
            'failed_checks': len(results.get('failed_checks', [])),
            'duration_ms': results.get('duration_ms', 0)
        }
    }


def is_service_healthy() -> bool:
    """Simple boolean check for service health."""
    return health_checker.is_healthy()