"""
Gunicorn Configuration for Production Deployment

This configuration file provides optimized settings for running
the Python Flask backend in production with Gunicorn WSGI server.
"""

import os
import multiprocessing

# Server socket
bind = f"0.0.0.0:{os.getenv('PORT', '5000')}"
backlog = 2048

# Worker processes
workers = int(os.getenv('WORKERS', multiprocessing.cpu_count() * 2 + 1))
worker_class = "gevent"
worker_connections = 1000
max_requests = 1000
max_requests_jitter = 100

# Timeout settings
timeout = 30
keepalive = 2
graceful_timeout = 30

# Logging
accesslog = "-"
errorlog = "-"
loglevel = os.getenv('LOG_LEVEL', 'warning').lower()
access_log_format = '%(h)s %(l)s %(u)s %(t)s "%(r)s" %(s)s %(b)s "%(f)s" "%(a)s" %(D)s'

# Process naming
proc_name = 'cyber-fraud-python-backend'

# Server mechanics
daemon = False
pidfile = '/tmp/gunicorn.pid'
user = None
group = None
tmp_upload_dir = None

# SSL (if certificates are provided)
keyfile = os.getenv('SSL_KEY_PATH')
certfile = os.getenv('SSL_CERT_PATH')

# Application preloading
preload_app = True

# Worker process management
worker_tmp_dir = '/dev/shm'  # Use memory for worker temp files

# Security
limit_request_line = 4094
limit_request_fields = 100
limit_request_field_size = 8190

# Performance tuning
worker_rlimit_nofile = 65535
worker_rlimit_core = 0

# Hooks for monitoring and health checks
def on_starting(server):
    """Called just before the master process is initialized."""
    server.log.info("Starting Cyber Fraud Python Backend")

def on_reload(server):
    """Called to recycle workers during a reload via SIGHUP."""
    server.log.info("Reloading Cyber Fraud Python Backend")

def when_ready(server):
    """Called just after the server is started."""
    server.log.info("Cyber Fraud Python Backend is ready. Listening on: %s", server.address)

def worker_int(worker):
    """Called just after a worker exited on SIGINT or SIGQUIT."""
    worker.log.info("Worker received INT or QUIT signal")

def pre_fork(server, worker):
    """Called just before a worker is forked."""
    server.log.debug("Worker %s is being forked", worker.pid)

def post_fork(server, worker):
    """Called just after a worker has been forked."""
    server.log.debug("Worker %s forked", worker.pid)

def post_worker_init(worker):
    """Called just after a worker has initialized the application."""
    worker.log.debug("Worker %s initialized", worker.pid)

def worker_abort(worker):
    """Called when a worker received the SIGABRT signal."""
    worker.log.info("Worker %s aborted", worker.pid)

def pre_exec(server):
    """Called just before a new master process is forked."""
    server.log.info("Forked child, re-executing.")

def pre_request(worker, req):
    """Called just before a worker processes the request."""
    worker.log.debug("%s %s", req.method, req.path)

def post_request(worker, req, environ, resp):
    """Called after a worker processes the request."""
    worker.log.debug("Response: %s", resp.status_code)

def child_exit(server, worker):
    """Called just after a worker has been reaped."""
    server.log.info("Worker %s exited", worker.pid)

def worker_exit(server, worker):
    """Called just after a worker has been reaped."""
    server.log.info("Worker %s cleaned up", worker.pid)

def nworkers_changed(server, new_value, old_value):
    """Called just after num_workers has been changed."""
    server.log.info("Number of workers changed from %s to %s", old_value, new_value)

def on_exit(server):
    """Called just before exiting."""
    server.log.info("Shutting down Cyber Fraud Python Backend")

# Environment-specific configurations
if os.getenv('FLASK_ENV') == 'development':
    # Development settings
    reload = True
    reload_extra_files = ['app.py', 'data_utils.py', 'streaming_api.py']
    workers = 1
    loglevel = 'debug'
    
elif os.getenv('FLASK_ENV') == 'production':
    # Production settings
    reload = False
    preload_app = True
    worker_class = "gevent"
    
    # Enable process monitoring in production
    def worker_exit(server, worker):
        """Enhanced worker exit logging for production."""
        server.log.warning("Production worker %s exited unexpectedly", worker.pid)
        
    def worker_abort(worker):
        """Enhanced worker abort logging for production."""
        worker.log.error("Production worker %s aborted - possible memory issue", worker.pid)

# Custom error handling
def default_proc_name(name):
    """Return the default process name."""
    return f"cyber-fraud-backend: {name}"

# Monitoring and health check configuration
def application_close():
    """Called when the application is being closed."""
    print("Application is shutting down gracefully")

# Memory and resource limits
if os.getenv('ENABLE_MEMORY_LIMIT', 'false').lower() == 'true':
    import resource
    
    # Set memory limit (in bytes)
    memory_limit = int(os.getenv('MEMORY_LIMIT_MB', '1024')) * 1024 * 1024
    resource.setrlimit(resource.RLIMIT_AS, (memory_limit, memory_limit))
    
    def post_worker_init(worker):
        """Set resource limits for each worker."""
        resource.setrlimit(resource.RLIMIT_AS, (memory_limit, memory_limit))
        worker.log.info("Memory limit set to %d MB for worker %s", 
                        memory_limit // (1024 * 1024), worker.pid)