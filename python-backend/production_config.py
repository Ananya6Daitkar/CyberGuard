"""
Production Configuration Module for Python Backend

This module provides production-specific configuration settings,
logging setup, and monitoring capabilities.
"""

import os
import logging
import logging.handlers
from pathlib import Path
from typing import Dict, Any, Optional


class ProductionConfig:
    """Production configuration class with security and performance optimizations."""
    
    def __init__(self):
        self.load_environment()
        self.setup_logging()
        self.validate_configuration()
    
    def load_environment(self):
        """Load and validate environment variables."""
        # Flask Configuration
        self.FLASK_ENV = os.getenv('FLASK_ENV', 'production')
        self.FLASK_DEBUG = os.getenv('FLASK_DEBUG', '0').lower() in ('1', 'true', 'yes')
        self.SECRET_KEY = os.getenv('SECRET_KEY')
        
        # Server Configuration
        self.PORT = int(os.getenv('PORT', '5000'))
        self.HOST = os.getenv('HOST', '0.0.0.0')
        self.WORKERS = int(os.getenv('WORKERS', '4'))
        
        # File Paths
        self.DATA_PATH = os.getenv('DATA_PATH', '/app/data')
        self.MODELS_PATH = os.getenv('MODELS_PATH', '/app/models')
        
        # Security Configuration
        self.ALLOWED_HOSTS = os.getenv('ALLOWED_HOSTS', '').split(',')
        self.FORCE_HTTPS = os.getenv('FORCE_HTTPS', 'true').lower() in ('true', '1', 'yes')
        
        # CORS Configuration
        self.FRONTEND_URL = os.getenv('FRONTEND_URL')
        self.BACKEND_URL = os.getenv('BACKEND_URL')
        self.CORS_ORIGINS = os.getenv('CORS_ORIGINS', '').split(',')
        
        # Performance Configuration
        self.API_RATE_LIMIT = int(os.getenv('API_RATE_LIMIT', '1000'))
        self.API_TIMEOUT = int(os.getenv('API_TIMEOUT', '30'))
        self.STREAMING_INTERVAL = int(os.getenv('STREAMING_INTERVAL', '60'))
        
        # Email Configuration
        self.EMAIL_HOST = os.getenv('EMAIL_HOST')
        self.EMAIL_PORT = int(os.getenv('EMAIL_PORT', '587'))
        self.EMAIL_USER = os.getenv('EMAIL_USER')
        self.EMAIL_PASSWORD = os.getenv('EMAIL_PASSWORD')
        self.EMAIL_USE_TLS = os.getenv('EMAIL_USE_TLS', 'true').lower() in ('true', '1', 'yes')
        
        # Monitoring Configuration
        self.ENABLE_METRICS = os.getenv('ENABLE_METRICS', 'true').lower() in ('true', '1', 'yes')
        self.METRICS_PORT = int(os.getenv('METRICS_PORT', '9090'))
        self.HEALTH_CHECK_INTERVAL = int(os.getenv('HEALTH_CHECK_INTERVAL', '30'))
        
        # Logging Configuration
        self.LOG_LEVEL = os.getenv('LOG_LEVEL', 'WARNING')
        self.LOG_FILE = os.getenv('LOG_FILE', '/var/log/python-backend/app.log')
        self.LOG_MAX_SIZE = os.getenv('LOG_MAX_SIZE', '100MB')
        self.LOG_BACKUP_COUNT = int(os.getenv('LOG_BACKUP_COUNT', '5'))
        self.SYSLOG_ENABLED = os.getenv('SYSLOG_ENABLED', 'false').lower() in ('true', '1', 'yes')
        self.SYSLOG_HOST = os.getenv('SYSLOG_HOST')
        self.SYSLOG_PORT = int(os.getenv('SYSLOG_PORT', '514'))
        
        # SSL Configuration
        self.SSL_CERT_PATH = os.getenv('SSL_CERT_PATH')
        self.SSL_KEY_PATH = os.getenv('SSL_KEY_PATH')
        
        # Database Configuration (if applicable)
        self.DATABASE_URL = os.getenv('DATABASE_URL')
        self.REDIS_URL = os.getenv('REDIS_URL')
        
        # Backup Configuration
        self.BACKUP_ENABLED = os.getenv('BACKUP_ENABLED', 'false').lower() in ('true', '1', 'yes')
        self.BACKUP_SCHEDULE = os.getenv('BACKUP_SCHEDULE', '0 2 * * *')
        self.BACKUP_RETENTION_DAYS = int(os.getenv('BACKUP_RETENTION_DAYS', '30'))
        self.BACKUP_S3_BUCKET = os.getenv('BACKUP_S3_BUCKET')
    
    def setup_logging(self):
        """Configure production logging with rotation and remote logging."""
        # Create logs directory if it doesn't exist
        log_dir = Path(self.LOG_FILE).parent
        log_dir.mkdir(parents=True, exist_ok=True)
        
        # Configure root logger
        logger = logging.getLogger()
        logger.setLevel(getattr(logging, self.LOG_LEVEL.upper(), logging.WARNING))
        
        # Clear existing handlers
        logger.handlers.clear()
        
        # Console handler for container logs
        console_handler = logging.StreamHandler()
        console_formatter = logging.Formatter(
            '%(asctime)s - %(name)s - %(levelname)s - %(message)s'
        )
        console_handler.setFormatter(console_formatter)
        logger.addHandler(console_handler)
        
        # File handler with rotation
        try:
            file_handler = logging.handlers.RotatingFileHandler(
                self.LOG_FILE,
                maxBytes=self._parse_size(self.LOG_MAX_SIZE),
                backupCount=self.LOG_BACKUP_COUNT
            )
            file_formatter = logging.Formatter(
                '%(asctime)s - %(name)s - %(levelname)s - %(funcName)s:%(lineno)d - %(message)s'
            )
            file_handler.setFormatter(file_formatter)
            logger.addHandler(file_handler)
        except (OSError, PermissionError) as e:
            logger.warning(f"Could not set up file logging: {e}")
        
        # Syslog handler for centralized logging
        if self.SYSLOG_ENABLED and self.SYSLOG_HOST:
            try:
                syslog_handler = logging.handlers.SysLogHandler(
                    address=(self.SYSLOG_HOST, self.SYSLOG_PORT)
                )
                syslog_formatter = logging.Formatter(
                    'python-backend: %(name)s - %(levelname)s - %(message)s'
                )
                syslog_handler.setFormatter(syslog_formatter)
                logger.addHandler(syslog_handler)
            except Exception as e:
                logger.warning(f"Could not set up syslog: {e}")
    
    def _parse_size(self, size_str: str) -> int:
        """Parse size string like '100MB' to bytes."""
        size_str = size_str.upper()
        if size_str.endswith('KB'):
            return int(size_str[:-2]) * 1024
        elif size_str.endswith('MB'):
            return int(size_str[:-2]) * 1024 * 1024
        elif size_str.endswith('GB'):
            return int(size_str[:-2]) * 1024 * 1024 * 1024
        else:
            return int(size_str)
    
    def validate_configuration(self):
        """Validate critical configuration settings."""
        errors = []
        
        # Check required settings
        if not self.SECRET_KEY:
            errors.append("SECRET_KEY is required in production")
        
        if not self.FRONTEND_URL:
            errors.append("FRONTEND_URL is required for CORS configuration")
        
        if self.EMAIL_USER and not self.EMAIL_PASSWORD:
            errors.append("EMAIL_PASSWORD is required when EMAIL_USER is set")
        
        # Check file paths
        if not os.path.exists(self.DATA_PATH):
            errors.append(f"Data path does not exist: {self.DATA_PATH}")
        
        if not os.path.exists(self.MODELS_PATH):
            errors.append(f"Models path does not exist: {self.MODELS_PATH}")
        
        # Check SSL configuration
        if self.FORCE_HTTPS:
            if self.SSL_CERT_PATH and not os.path.exists(self.SSL_CERT_PATH):
                errors.append(f"SSL certificate not found: {self.SSL_CERT_PATH}")
            
            if self.SSL_KEY_PATH and not os.path.exists(self.SSL_KEY_PATH):
                errors.append(f"SSL key not found: {self.SSL_KEY_PATH}")
        
        if errors:
            raise ValueError(f"Configuration validation failed: {'; '.join(errors)}")
    
    def get_flask_config(self) -> Dict[str, Any]:
        """Get Flask-specific configuration dictionary."""
        return {
            'ENV': self.FLASK_ENV,
            'DEBUG': self.FLASK_DEBUG,
            'SECRET_KEY': self.SECRET_KEY,
            'TESTING': False,
            'JSON_SORT_KEYS': False,
            'JSONIFY_PRETTYPRINT_REGULAR': False,
        }
    
    def get_cors_config(self) -> Dict[str, Any]:
        """Get CORS configuration dictionary."""
        origins = [url.strip() for url in self.CORS_ORIGINS if url.strip()]
        if self.FRONTEND_URL and self.FRONTEND_URL not in origins:
            origins.append(self.FRONTEND_URL)
        if self.BACKEND_URL and self.BACKEND_URL not in origins:
            origins.append(self.BACKEND_URL)
        
        return {
            'origins': origins,
            'methods': ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
            'allow_headers': ['Content-Type', 'Authorization', 'X-Requested-With'],
            'supports_credentials': True,
            'max_age': 3600  # Cache preflight for 1 hour
        }
    
    def get_email_config(self) -> Optional[Dict[str, Any]]:
        """Get email configuration dictionary."""
        if not self.EMAIL_USER or not self.EMAIL_PASSWORD:
            return None
        
        return {
            'host': self.EMAIL_HOST,
            'port': self.EMAIL_PORT,
            'username': self.EMAIL_USER,
            'password': self.EMAIL_PASSWORD,
            'use_tls': self.EMAIL_USE_TLS,
            'timeout': self.API_TIMEOUT
        }
    
    def is_production(self) -> bool:
        """Check if running in production environment."""
        return self.FLASK_ENV == 'production'
    
    def __repr__(self):
        return f"ProductionConfig(env={self.FLASK_ENV}, debug={self.FLASK_DEBUG})"


# Global configuration instance
config = ProductionConfig()


def get_config() -> ProductionConfig:
    """Get the global configuration instance."""
    return config


def setup_production_logging():
    """Set up production logging configuration."""
    config.setup_logging()
    logger = logging.getLogger(__name__)
    logger.info("Production logging configured successfully")


def validate_production_environment():
    """Validate production environment configuration."""
    try:
        config.validate_configuration()
        logger = logging.getLogger(__name__)
        logger.info("Production environment validation passed")
        return True
    except ValueError as e:
        logger = logging.getLogger(__name__)
        logger.error(f"Production environment validation failed: {e}")
        return False


# Health check configuration
HEALTH_CHECK_CONFIG = {
    'interval': config.HEALTH_CHECK_INTERVAL,
    'timeout': config.API_TIMEOUT,
    'checks': [
        'ml_models',
        'data_files',
        'disk_space',
        'memory_usage',
        'email_config'
    ]
}

# Monitoring configuration
MONITORING_CONFIG = {
    'enabled': config.ENABLE_METRICS,
    'port': config.METRICS_PORT,
    'metrics': [
        'request_count',
        'request_duration',
        'error_rate',
        'model_prediction_time',
        'data_processing_time'
    ]
}