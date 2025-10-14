"""
Monitoring and Metrics Module for Python Backend

Provides application performance monitoring, metrics collection,
and alerting capabilities for production deployment.
"""

import time
import logging
import threading
from collections import defaultdict, deque
from datetime import datetime, timedelta
from typing import Dict, Any, List, Optional, Callable
from functools import wraps
import psutil
import os

logger = logging.getLogger(__name__)


class MetricsCollector:
    """Collects and stores application metrics."""
    
    def __init__(self, max_history: int = 1000):
        self.max_history = max_history
        self.metrics = defaultdict(lambda: deque(maxlen=max_history))
        self.counters = defaultdict(int)
        self.gauges = defaultdict(float)
        self.histograms = defaultdict(list)
        self.start_time = time.time()
        self._lock = threading.Lock()
    
    def increment_counter(self, name: str, value: int = 1, tags: Dict[str, str] = None):
        """Increment a counter metric."""
        with self._lock:
            key = self._make_key(name, tags)
            self.counters[key] += value
            self._add_metric_point(name, value, 'counter', tags)
    
    def set_gauge(self, name: str, value: float, tags: Dict[str, str] = None):
        """Set a gauge metric value."""
        with self._lock:
            key = self._make_key(name, tags)
            self.gauges[key] = value
            self._add_metric_point(name, value, 'gauge', tags)
    
    def record_histogram(self, name: str, value: float, tags: Dict[str, str] = None):
        """Record a histogram value."""
        with self._lock:
            key = self._make_key(name, tags)
            self.histograms[key].append(value)
            # Keep only recent values
            if len(self.histograms[key]) > self.max_history:
                self.histograms[key] = self.histograms[key][-self.max_history:]
            self._add_metric_point(name, value, 'histogram', tags)
    
    def record_timing(self, name: str, duration_ms: float, tags: Dict[str, str] = None):
        """Record a timing metric."""
        self.record_histogram(f"{name}_duration_ms", duration_ms, tags)
    
    def _make_key(self, name: str, tags: Dict[str, str] = None) -> str:
        """Create a unique key for the metric."""
        if not tags:
            return name
        tag_str = ','.join(f"{k}={v}" for k, v in sorted(tags.items()))
        return f"{name}[{tag_str}]"
    
    def _add_metric_point(self, name: str, value: float, metric_type: str, tags: Dict[str, str] = None):
        """Add a metric data point with timestamp."""
        point = {
            'timestamp': datetime.utcnow().isoformat(),
            'name': name,
            'value': value,
            'type': metric_type,
            'tags': tags or {}
        }
        self.metrics[name].append(point)
    
    def get_metrics_summary(self) -> Dict[str, Any]:
        """Get a summary of all metrics."""
        with self._lock:
            summary = {
                'timestamp': datetime.utcnow().isoformat(),
                'uptime_seconds': time.time() - self.start_time,
                'counters': dict(self.counters),
                'gauges': dict(self.gauges),
                'histograms': {}
            }
            
            # Calculate histogram statistics
            for key, values in self.histograms.items():
                if values:
                    summary['histograms'][key] = {
                        'count': len(values),
                        'min': min(values),
                        'max': max(values),
                        'avg': sum(values) / len(values),
                        'p50': self._percentile(values, 50),
                        'p95': self._percentile(values, 95),
                        'p99': self._percentile(values, 99)
                    }
            
            return summary
    
    def get_metric_history(self, name: str, limit: int = 100) -> List[Dict[str, Any]]:
        """Get historical data for a specific metric."""
        with self._lock:
            history = list(self.metrics[name])
            return history[-limit:] if limit else history
    
    def _percentile(self, values: List[float], percentile: int) -> float:
        """Calculate percentile value."""
        if not values:
            return 0.0
        sorted_values = sorted(values)
        index = int((percentile / 100.0) * len(sorted_values))
        return sorted_values[min(index, len(sorted_values) - 1)]
    
    def reset_metrics(self):
        """Reset all metrics."""
        with self._lock:
            self.counters.clear()
            self.gauges.clear()
            self.histograms.clear()
            self.metrics.clear()


class PerformanceMonitor:
    """Monitors application performance and system resources."""
    
    def __init__(self, metrics_collector: MetricsCollector):
        self.metrics = metrics_collector
        self.monitoring_active = False
        self.monitor_thread = None
        self.monitor_interval = 30  # seconds
    
    def start_monitoring(self, interval: int = 30):
        """Start background monitoring."""
        if self.monitoring_active:
            return
        
        self.monitor_interval = interval
        self.monitoring_active = True
        self.monitor_thread = threading.Thread(target=self._monitor_loop, daemon=True)
        self.monitor_thread.start()
        logger.info(f"Performance monitoring started (interval: {interval}s)")
    
    def stop_monitoring(self):
        """Stop background monitoring."""
        self.monitoring_active = False
        if self.monitor_thread:
            self.monitor_thread.join(timeout=5)
        logger.info("Performance monitoring stopped")
    
    def _monitor_loop(self):
        """Main monitoring loop."""
        while self.monitoring_active:
            try:
                self._collect_system_metrics()
                time.sleep(self.monitor_interval)
            except Exception as e:
                logger.error(f"Error in monitoring loop: {e}")
                time.sleep(self.monitor_interval)
    
    def _collect_system_metrics(self):
        """Collect system resource metrics."""
        try:
            # CPU metrics
            cpu_percent = psutil.cpu_percent(interval=1)
            self.metrics.set_gauge('system_cpu_percent', cpu_percent)
            
            # Memory metrics
            memory = psutil.virtual_memory()
            self.metrics.set_gauge('system_memory_percent', memory.percent)
            self.metrics.set_gauge('system_memory_available_gb', memory.available / (1024**3))
            
            # Disk metrics
            disk = psutil.disk_usage('/')
            self.metrics.set_gauge('system_disk_percent', (disk.used / disk.total) * 100)
            self.metrics.set_gauge('system_disk_free_gb', disk.free / (1024**3))
            
            # Process metrics
            process = psutil.Process()
            self.metrics.set_gauge('process_memory_mb', process.memory_info().rss / (1024**2))
            self.metrics.set_gauge('process_cpu_percent', process.cpu_percent())
            
            # Network metrics (if available)
            try:
                net_io = psutil.net_io_counters()
                self.metrics.set_gauge('network_bytes_sent', net_io.bytes_sent)
                self.metrics.set_gauge('network_bytes_recv', net_io.bytes_recv)
            except Exception:
                pass  # Network metrics not available on all systems
            
        except Exception as e:
            logger.warning(f"Could not collect system metrics: {e}")


class RequestTracker:
    """Tracks HTTP request metrics."""
    
    def __init__(self, metrics_collector: MetricsCollector):
        self.metrics = metrics_collector
    
    def track_request(self, endpoint: str, method: str, status_code: int, duration_ms: float):
        """Track a completed HTTP request."""
        tags = {
            'endpoint': endpoint,
            'method': method,
            'status_code': str(status_code)
        }
        
        # Increment request counter
        self.metrics.increment_counter('http_requests_total', tags=tags)
        
        # Record request duration
        self.metrics.record_timing('http_request_duration', duration_ms, tags=tags)
        
        # Track error rates
        if status_code >= 400:
            self.metrics.increment_counter('http_errors_total', tags=tags)
        
        # Track status code distribution
        self.metrics.increment_counter(f'http_status_{status_code}', tags={'endpoint': endpoint})


class MLModelMonitor:
    """Monitors ML model performance and predictions."""
    
    def __init__(self, metrics_collector: MetricsCollector):
        self.metrics = metrics_collector
    
    def track_prediction(self, model_name: str, duration_ms: float, input_size: int = None):
        """Track a model prediction."""
        tags = {'model': model_name}
        
        # Track prediction count
        self.metrics.increment_counter('ml_predictions_total', tags=tags)
        
        # Track prediction duration
        self.metrics.record_timing('ml_prediction_duration', duration_ms, tags=tags)
        
        # Track input size if provided
        if input_size is not None:
            self.metrics.record_histogram('ml_input_size', input_size, tags=tags)
    
    def track_model_load(self, model_name: str, success: bool, duration_ms: float):
        """Track model loading."""
        tags = {'model': model_name, 'success': str(success)}
        
        self.metrics.increment_counter('ml_model_loads_total', tags=tags)
        self.metrics.record_timing('ml_model_load_duration', duration_ms, tags=tags)
    
    def track_data_processing(self, operation: str, duration_ms: float, rows_processed: int = None):
        """Track data processing operations."""
        tags = {'operation': operation}
        
        self.metrics.increment_counter('data_processing_total', tags=tags)
        self.metrics.record_timing('data_processing_duration', duration_ms, tags=tags)
        
        if rows_processed is not None:
            self.metrics.record_histogram('data_rows_processed', rows_processed, tags=tags)


def timing_decorator(metrics_collector: MetricsCollector, metric_name: str, tags: Dict[str, str] = None):
    """Decorator to automatically time function execution."""
    def decorator(func: Callable):
        @wraps(func)
        def wrapper(*args, **kwargs):
            start_time = time.time()
            try:
                result = func(*args, **kwargs)
                success = True
                return result
            except Exception as e:
                success = False
                raise
            finally:
                duration_ms = (time.time() - start_time) * 1000
                final_tags = (tags or {}).copy()
                final_tags['function'] = func.__name__
                final_tags['success'] = str(success)
                metrics_collector.record_timing(metric_name, duration_ms, final_tags)
        return wrapper
    return decorator


class AlertManager:
    """Manages alerts based on metrics thresholds."""
    
    def __init__(self, metrics_collector: MetricsCollector):
        self.metrics = metrics_collector
        self.alert_rules = []
        self.alert_history = deque(maxlen=1000)
        self.alert_cooldowns = {}  # Prevent spam
    
    def add_alert_rule(self, name: str, metric: str, threshold: float, 
                      comparison: str = 'gt', cooldown_minutes: int = 15):
        """Add an alert rule."""
        rule = {
            'name': name,
            'metric': metric,
            'threshold': threshold,
            'comparison': comparison,  # 'gt', 'lt', 'eq'
            'cooldown_minutes': cooldown_minutes
        }
        self.alert_rules.append(rule)
        logger.info(f"Added alert rule: {name}")
    
    def check_alerts(self) -> List[Dict[str, Any]]:
        """Check all alert rules and return triggered alerts."""
        triggered_alerts = []
        current_metrics = self.metrics.get_metrics_summary()
        
        for rule in self.alert_rules:
            alert_key = rule['name']
            
            # Check cooldown
            if alert_key in self.alert_cooldowns:
                cooldown_until = self.alert_cooldowns[alert_key]
                if datetime.utcnow() < cooldown_until:
                    continue
            
            # Get metric value
            metric_value = self._get_metric_value(current_metrics, rule['metric'])
            if metric_value is None:
                continue
            
            # Check threshold
            triggered = False
            if rule['comparison'] == 'gt' and metric_value > rule['threshold']:
                triggered = True
            elif rule['comparison'] == 'lt' and metric_value < rule['threshold']:
                triggered = True
            elif rule['comparison'] == 'eq' and metric_value == rule['threshold']:
                triggered = True
            
            if triggered:
                alert = {
                    'name': rule['name'],
                    'metric': rule['metric'],
                    'current_value': metric_value,
                    'threshold': rule['threshold'],
                    'comparison': rule['comparison'],
                    'timestamp': datetime.utcnow().isoformat(),
                    'severity': self._determine_severity(rule, metric_value)
                }
                
                triggered_alerts.append(alert)
                self.alert_history.append(alert)
                
                # Set cooldown
                cooldown_until = datetime.utcnow() + timedelta(minutes=rule['cooldown_minutes'])
                self.alert_cooldowns[alert_key] = cooldown_until
                
                logger.warning(f"Alert triggered: {alert['name']} - {metric_value} {rule['comparison']} {rule['threshold']}")
        
        return triggered_alerts
    
    def _get_metric_value(self, metrics: Dict[str, Any], metric_path: str) -> Optional[float]:
        """Extract metric value from metrics dictionary."""
        try:
            parts = metric_path.split('.')
            value = metrics
            for part in parts:
                value = value[part]
            return float(value)
        except (KeyError, ValueError, TypeError):
            return None
    
    def _determine_severity(self, rule: Dict[str, Any], value: float) -> str:
        """Determine alert severity based on how far the value exceeds threshold."""
        threshold = rule['threshold']
        
        if rule['comparison'] == 'gt':
            ratio = value / threshold if threshold > 0 else float('inf')
        elif rule['comparison'] == 'lt':
            ratio = threshold / value if value > 0 else float('inf')
        else:
            ratio = 1.0
        
        if ratio >= 2.0:
            return 'critical'
        elif ratio >= 1.5:
            return 'high'
        elif ratio >= 1.2:
            return 'medium'
        else:
            return 'low'
    
    def get_alert_history(self, limit: int = 50) -> List[Dict[str, Any]]:
        """Get recent alert history."""
        return list(self.alert_history)[-limit:]


# Global monitoring instances
metrics_collector = MetricsCollector()
performance_monitor = PerformanceMonitor(metrics_collector)
request_tracker = RequestTracker(metrics_collector)
ml_monitor = MLModelMonitor(metrics_collector)
alert_manager = AlertManager(metrics_collector)


def setup_default_alerts():
    """Set up default alert rules for production monitoring."""
    # System resource alerts
    alert_manager.add_alert_rule(
        name='high_cpu_usage',
        metric='gauges.system_cpu_percent',
        threshold=80.0,
        comparison='gt',
        cooldown_minutes=10
    )
    
    alert_manager.add_alert_rule(
        name='high_memory_usage',
        metric='gauges.system_memory_percent',
        threshold=85.0,
        comparison='gt',
        cooldown_minutes=10
    )
    
    alert_manager.add_alert_rule(
        name='low_disk_space',
        metric='gauges.system_disk_free_gb',
        threshold=1.0,
        comparison='lt',
        cooldown_minutes=30
    )
    
    # Application performance alerts
    alert_manager.add_alert_rule(
        name='high_error_rate',
        metric='counters.http_errors_total',
        threshold=10,
        comparison='gt',
        cooldown_minutes=5
    )
    
    logger.info("Default monitoring alerts configured")


def get_monitoring_status() -> Dict[str, Any]:
    """Get current monitoring status."""
    return {
        'monitoring_active': performance_monitor.monitoring_active,
        'metrics_collected': len(metrics_collector.counters) + len(metrics_collector.gauges),
        'alert_rules': len(alert_manager.alert_rules),
        'recent_alerts': len(alert_manager.get_alert_history(limit=10))
    }


def start_monitoring(config=None):
    """Start all monitoring components."""
    try:
        # Start performance monitoring
        interval = getattr(config, 'HEALTH_CHECK_INTERVAL', 30) if config else 30
        performance_monitor.start_monitoring(interval)
        
        # Set up default alerts
        setup_default_alerts()
        
        logger.info("Monitoring system started successfully")
        return True
    except Exception as e:
        logger.error(f"Failed to start monitoring: {e}")
        return False


def stop_monitoring():
    """Stop all monitoring components."""
    try:
        performance_monitor.stop_monitoring()
        logger.info("Monitoring system stopped")
    except Exception as e:
        logger.error(f"Error stopping monitoring: {e}")


# Decorator for easy function timing
def monitor_timing(metric_name: str, tags: Dict[str, str] = None):
    """Decorator to monitor function execution time."""
    return timing_decorator(metrics_collector, metric_name, tags)