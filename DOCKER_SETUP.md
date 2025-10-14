# Docker Setup Guide

This guide explains how to set up and run the Cyber Fraud Dashboard using Docker.

## Prerequisites

- Docker and Docker Compose installed
- Git (to clone the repository)

## Environment Configuration

### 1. Copy Environment File

```bash
cp .env.docker .env
```

### 2. Update Environment Variables

Edit the `.env` file with your actual configuration:

```bash
# Email Configuration (Required for alert notifications)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
EMAIL_USE_TLS=true

# Security Configuration (Generate strong secrets)
JWT_SECRET=your-jwt-secret-key-here
SECRET_KEY=your-flask-secret-key-here

# Database Configuration
POSTGRES_DB=gamifyx
POSTGRES_USER=gamifyx_user
POSTGRES_PASSWORD=strong-database-password

# Service URLs (Update for production)
FRONTEND_URL=http://localhost:3000
BACKEND_URL=http://localhost:3001
PYTHON_API_URL=http://localhost:5000
```

## Development Setup

### 1. Start All Services

```bash
docker-compose up -d
```

### 2. View Logs

```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f python-backend
docker-compose logs -f frontend
docker-compose logs -f backend
```

### 3. Stop Services

```bash
docker-compose down
```

## Production Setup

### 1. Use Production Configuration

```bash
docker-compose -f docker-compose.prod.yml up -d
```

### 2. Environment Variables for Production

Update your `.env` file with production values:

```bash
# Production URLs
FRONTEND_URL=https://your-domain.com
BACKEND_URL=https://api.your-domain.com
PYTHON_API_URL=https://ml-api.your-domain.com

# Production Database
POSTGRES_PASSWORD=very-strong-production-password

# Production Secrets
JWT_SECRET=production-jwt-secret-256-bits
SECRET_KEY=production-flask-secret-256-bits
```

## Service Architecture

### Services Overview

- **Frontend** (Port 3000): Next.js React application
- **Backend** (Port 3001): Node.js/TypeScript API server
- **Python Backend** (Port 5000): Flask ML/Analytics API
- **PostgreSQL** (Port 5432): Database server
- **Redis** (Port 6379): Cache and session store

### Network Configuration

All services run on the `gamifyx-network` bridge network, allowing internal communication between containers.

## Volume Mounts

### Development Volumes

- `./frontend:/app` - Frontend source code (hot reload)
- `./backend:/app` - Backend source code (hot reload)
- `./python-backend:/app` - Python backend source code (hot reload)
- `./data:/app/data:ro` - CSV data files (read-only)
- `./python-backend/models:/app/models` - ML model files

### Production Volumes

- `./data:/app/data:ro` - CSV data files (read-only)
- `./python-backend/models:/app/models:ro` - ML model files (read-only)
- `postgres_data_prod` - Database persistence
- `redis_data_prod` - Redis persistence

## Health Checks

### Check Service Health

```bash
# Python backend health
curl http://localhost:5000/api/health

# Frontend
curl http://localhost:3000

# Backend API
curl http://localhost:3001/api/health
```

### Docker Health Status

```bash
docker-compose ps
```

## Troubleshooting

### Common Issues

1. **Port Conflicts**
   ```bash
   # Check what's using the ports
   lsof -i :3000
   lsof -i :3001
   lsof -i :5000
   ```

2. **Permission Issues**
   ```bash
   # Fix file permissions
   sudo chown -R $USER:$USER ./data
   sudo chown -R $USER:$USER ./python-backend/models
   ```

3. **Database Connection Issues**
   ```bash
   # Reset database
   docker-compose down -v
   docker-compose up -d postgres
   # Wait for postgres to start, then start other services
   docker-compose up -d
   ```

4. **Python Backend Model Loading**
   ```bash
   # Check if model files exist
   ls -la python-backend/models/
   
   # Check Python backend logs
   docker-compose logs python-backend
   ```

### Debugging Commands

```bash
# Enter container shell
docker-compose exec python-backend bash
docker-compose exec frontend bash
docker-compose exec backend bash

# View container resource usage
docker stats

# Rebuild specific service
docker-compose build python-backend
docker-compose up -d python-backend
```

## Data Management

### CSV Data Files

Ensure these files are present in the `./data` directory:
- `cybercrime_complaints.csv`
- `cybercrime_complaints_complex.csv`

### ML Model Files

Ensure these files are present in the `./python-backend/models` directory:
- `withdrawal_predictor_xgb.joblib`
- `hotspot_clusterer.joblib`
- `model_feature_columns.joblib`
- `label_encoder.joblib`

## Security Considerations

### Environment Variables

- Never commit `.env` files to version control
- Use strong, unique passwords for production
- Rotate secrets regularly
- Use environment-specific configurations

### Network Security

- In production, use reverse proxy (nginx/traefik)
- Enable HTTPS/TLS for all external communications
- Restrict database access to internal network only
- Use Docker secrets for sensitive data in production

## Monitoring and Logging

### Log Levels

Configure logging in `.env`:
```bash
LOG_LEVEL=INFO  # Development
LOG_LEVEL=WARNING  # Production
```

### Log Aggregation

For production, consider using:
- ELK Stack (Elasticsearch, Logstash, Kibana)
- Fluentd
- Prometheus + Grafana

## Backup and Recovery

### Database Backup

```bash
# Create backup
docker-compose exec postgres pg_dump -U gamifyx_user gamifyx > backup.sql

# Restore backup
docker-compose exec -T postgres psql -U gamifyx_user gamifyx < backup.sql
```

### Model Files Backup

```bash
# Backup model files
tar -czf models-backup.tar.gz python-backend/models/

# Restore model files
tar -xzf models-backup.tar.gz
```