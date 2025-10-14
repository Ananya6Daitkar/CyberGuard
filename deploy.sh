#!/bin/bash

# Production Deployment Script for Cyber Fraud Dashboard
# This script handles the complete deployment process including
# environment setup, Docker builds, and service orchestration.

set -e  # Exit on any error

# Configuration
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_NAME="cyber-fraud-dashboard"
DOCKER_COMPOSE_FILE="docker-compose.production.yml"
ENV_FILE=".env.production"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Logging functions
log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

log_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Function to check prerequisites
check_prerequisites() {
    log_info "Checking prerequisites..."
    
    # Check Docker
    if ! command -v docker &> /dev/null; then
        log_error "Docker is not installed. Please install Docker first."
        exit 1
    fi
    
    # Check Docker Compose
    if ! command -v docker-compose &> /dev/null; then
        log_error "Docker Compose is not installed. Please install Docker Compose first."
        exit 1
    fi
    
    # Check if Docker daemon is running
    if ! docker info &> /dev/null; then
        log_error "Docker daemon is not running. Please start Docker first."
        exit 1
    fi
    
    log_success "Prerequisites check passed"
}

# Function to validate environment configuration
validate_environment() {
    log_info "Validating environment configuration..."
    
    if [ ! -f "$ENV_FILE" ]; then
        log_warning "Production environment file not found: $ENV_FILE"
        log_info "Creating from template..."
        
        cat > "$ENV_FILE" << EOF
# Production Environment Configuration
FLASK_ENV=production
FLASK_DEBUG=0
LOG_LEVEL=WARNING

# Security
SECRET_KEY=your-production-secret-key-change-this
ALLOWED_HOSTS=your-frontend-domain.com,api.your-domain.com

# URLs
FRONTEND_URL=https://your-frontend-domain.com
BACKEND_URL=https://api.your-domain.com
CORS_ORIGINS=https://your-frontend-domain.com,https://api.your-domain.com

# Email Configuration
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@domain.com
EMAIL_PASSWORD=your-app-password
EMAIL_USE_TLS=true

# Performance
WORKERS=4
STREAMING_INTERVAL=60
API_RATE_LIMIT=1000
API_TIMEOUT=30

# Monitoring
ENABLE_METRICS=true
METRICS_PORT=9090
HEALTH_CHECK_INTERVAL=30

# Logging
LOG_MAX_SIZE=100MB
LOG_BACKUP_COUNT=5
SYSLOG_ENABLED=false

# Optional: Grafana
GRAFANA_PASSWORD=secure-password-change-this
EOF
        
        log_warning "Please edit $ENV_FILE with your production values before continuing."
        read -p "Press Enter after updating the environment file..."
    fi
    
    # Source environment file
    set -a
    source "$ENV_FILE"
    set +a
    
    # Validate critical variables
    if [ -z "$SECRET_KEY" ] || [ "$SECRET_KEY" = "your-production-secret-key-change-this" ]; then
        log_error "SECRET_KEY must be set to a secure value in $ENV_FILE"
        exit 1
    fi
    
    if [ -z "$FRONTEND_URL" ] || [ "$FRONTEND_URL" = "https://your-frontend-domain.com" ]; then
        log_error "FRONTEND_URL must be set to your actual domain in $ENV_FILE"
        exit 1
    fi
    
    log_success "Environment validation passed"
}

# Function to validate data and model files
validate_files() {
    log_info "Validating required data and model files..."
    
    # Check data files
    if [ ! -d "data" ]; then
        log_error "Data directory not found. Please create 'data' directory with CSV files."
        exit 1
    fi
    
    required_data_files=("cybercrime_complaints.csv" "cybercrime_complaints_complex.csv")
    for file in "${required_data_files[@]}"; do
        if [ ! -f "data/$file" ]; then
            log_error "Required data file not found: data/$file"
            exit 1
        fi
    done
    
    # Check model files
    if [ ! -d "python-backend/models" ]; then
        log_error "Models directory not found. Please create 'python-backend/models' directory with ML model files."
        exit 1
    fi
    
    required_model_files=("withdrawal_predictor_xgb.joblib" "hotspot_clusterer.joblib" "model_feature_columns.joblib" "label_encoder.joblib")
    for file in "${required_model_files[@]}"; do
        if [ ! -f "python-backend/models/$file" ]; then
            log_error "Required model file not found: python-backend/models/$file"
            exit 1
        fi
    done
    
    log_success "File validation passed"
}

# Function to build Docker images
build_images() {
    log_info "Building Docker images..."
    
    # Build with production compose file
    docker-compose -f "$DOCKER_COMPOSE_FILE" build --no-cache
    
    log_success "Docker images built successfully"
}

# Function to run pre-deployment tests
run_tests() {
    log_info "Running pre-deployment tests..."
    
    # Test Python backend
    log_info "Testing Python backend..."
    cd python-backend
    
    # Create test virtual environment
    python -m venv test_venv
    source test_venv/bin/activate
    pip install -r requirements.txt
    
    # Run validation scripts
    if [ -f "validate_models.py" ]; then
        python validate_models.py
    fi
    
    if [ -f "validate_data_files.py" ]; then
        python validate_data_files.py
    fi
    
    # Clean up test environment
    deactivate
    rm -rf test_venv
    
    cd ..
    
    log_success "Pre-deployment tests passed"
}

# Function to deploy services
deploy_services() {
    log_info "Deploying services..."
    
    # Stop existing services
    log_info "Stopping existing services..."
    docker-compose -f "$DOCKER_COMPOSE_FILE" down --remove-orphans
    
    # Start services
    log_info "Starting services..."
    docker-compose -f "$DOCKER_COMPOSE_FILE" up -d
    
    # Wait for services to be healthy
    log_info "Waiting for services to be healthy..."
    sleep 30
    
    # Check service health
    check_service_health
    
    log_success "Services deployed successfully"
}

# Function to check service health
check_service_health() {
    log_info "Checking service health..."
    
    services=("python-backend" "backend" "frontend")
    
    for service in "${services[@]}"; do
        log_info "Checking $service health..."
        
        # Wait up to 2 minutes for service to be healthy
        timeout=120
        elapsed=0
        
        while [ $elapsed -lt $timeout ]; do
            if docker-compose -f "$DOCKER_COMPOSE_FILE" ps "$service" | grep -q "healthy"; then
                log_success "$service is healthy"
                break
            elif [ $elapsed -eq $((timeout - 10)) ]; then
                log_error "$service failed to become healthy within $timeout seconds"
                docker-compose -f "$DOCKER_COMPOSE_FILE" logs "$service"
                exit 1
            fi
            
            sleep 5
            elapsed=$((elapsed + 5))
        done
    done
    
    log_success "All services are healthy"
}

# Function to show deployment status
show_status() {
    log_info "Deployment Status:"
    echo
    
    # Show running containers
    docker-compose -f "$DOCKER_COMPOSE_FILE" ps
    echo
    
    # Show service URLs
    log_info "Service URLs:"
    echo "  Frontend: http://localhost:3000"
    echo "  Node.js Backend: http://localhost:3001"
    echo "  Python ML Backend: http://localhost:5000"
    echo "  Health Check: http://localhost:5000/api/health"
    
    if [ "$ENABLE_METRICS" = "true" ]; then
        echo "  Metrics: http://localhost:9090"
    fi
    
    if command -v docker-compose &> /dev/null && docker-compose -f "$DOCKER_COMPOSE_FILE" ps grafana &> /dev/null; then
        echo "  Grafana: http://localhost:3001"
    fi
    
    echo
}

# Function to show logs
show_logs() {
    local service=${1:-}
    
    if [ -n "$service" ]; then
        log_info "Showing logs for $service..."
        docker-compose -f "$DOCKER_COMPOSE_FILE" logs -f "$service"
    else
        log_info "Showing logs for all services..."
        docker-compose -f "$DOCKER_COMPOSE_FILE" logs -f
    fi
}

# Function to stop services
stop_services() {
    log_info "Stopping services..."
    docker-compose -f "$DOCKER_COMPOSE_FILE" down
    log_success "Services stopped"
}

# Function to clean up
cleanup() {
    log_info "Cleaning up..."
    docker-compose -f "$DOCKER_COMPOSE_FILE" down --volumes --remove-orphans
    docker system prune -f
    log_success "Cleanup completed"
}

# Function to backup data
backup_data() {
    local backup_dir="backup/$(date +%Y%m%d_%H%M%S)"
    
    log_info "Creating backup in $backup_dir..."
    mkdir -p "$backup_dir"
    
    # Backup data files
    cp -r data "$backup_dir/"
    
    # Backup model files
    cp -r python-backend/models "$backup_dir/"
    
    # Backup configuration
    cp "$ENV_FILE" "$backup_dir/"
    
    # Backup Docker volumes (if any)
    docker-compose -f "$DOCKER_COMPOSE_FILE" run --rm python-backend tar czf /tmp/logs_backup.tar.gz /var/log/python-backend 2>/dev/null || true
    
    log_success "Backup created in $backup_dir"
}

# Function to show help
show_help() {
    echo "Usage: $0 [COMMAND]"
    echo
    echo "Commands:"
    echo "  deploy     - Full deployment (default)"
    echo "  build      - Build Docker images only"
    echo "  start      - Start services"
    echo "  stop       - Stop services"
    echo "  restart    - Restart services"
    echo "  status     - Show deployment status"
    echo "  logs       - Show logs for all services"
    echo "  logs <svc> - Show logs for specific service"
    echo "  test       - Run pre-deployment tests"
    echo "  backup     - Backup data and configuration"
    echo "  cleanup    - Stop services and clean up"
    echo "  help       - Show this help message"
    echo
    echo "Examples:"
    echo "  $0 deploy          # Full deployment"
    echo "  $0 logs python-backend  # Show Python backend logs"
    echo "  $0 backup          # Create backup"
}

# Main execution
main() {
    local command=${1:-deploy}
    
    case "$command" in
        "deploy")
            check_prerequisites
            validate_environment
            validate_files
            run_tests
            build_images
            deploy_services
            show_status
            ;;
        "build")
            check_prerequisites
            build_images
            ;;
        "start")
            check_prerequisites
            docker-compose -f "$DOCKER_COMPOSE_FILE" up -d
            show_status
            ;;
        "stop")
            stop_services
            ;;
        "restart")
            stop_services
            sleep 5
            docker-compose -f "$DOCKER_COMPOSE_FILE" up -d
            show_status
            ;;
        "status")
            show_status
            ;;
        "logs")
            show_logs "$2"
            ;;
        "test")
            check_prerequisites
            validate_files
            run_tests
            ;;
        "backup")
            backup_data
            ;;
        "cleanup")
            cleanup
            ;;
        "help"|"-h"|"--help")
            show_help
            ;;
        *)
            log_error "Unknown command: $command"
            show_help
            exit 1
            ;;
    esac
}

# Run main function with all arguments
main "$@"