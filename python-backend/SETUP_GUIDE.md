# Python Backend Setup and Installation Guide

## Overview

This guide provides step-by-step instructions for setting up and running the Python Flask backend that provides machine learning-powered predictive analytics for the cyber fraud dashboard.

## Prerequisites

### System Requirements
- **Python**: 3.8 or higher
- **pip**: Python package installer
- **Git**: Version control system
- **Operating System**: Windows, macOS, or Linux

### Hardware Requirements
- **RAM**: Minimum 4GB, recommended 8GB+
- **Storage**: At least 2GB free space
- **CPU**: Multi-core processor recommended for ML operations

## Installation Methods

### Method 1: Local Development Setup

#### Step 1: Clone the Repository
```bash
git clone <repository-url>
cd <project-directory>
```

#### Step 2: Navigate to Python Backend Directory
```bash
cd python-backend
```

#### Step 3: Create Virtual Environment (Recommended)
```bash
# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate
```

#### Step 4: Install Python Dependencies
```bash
pip install -r requirements.txt
```

#### Step 5: Set Up Directory Structure
```bash
# Create required directories if they don't exist
mkdir -p models data
```

#### Step 6: Configure Data Files
1. **Copy CSV data files** to the `data/` directory:
   - `cybercrime_complaints.csv`
   - `cybercrime_complaints_complex.csv`

2. **Verify data file structure**:
   ```bash
   python validate_data_files.py
   ```

#### Step 7: Configure ML Model Files
1. **Copy ML model files** to the `models/` directory:
   - `withdrawal_predictor_xgb.joblib`
   - `hotspot_clusterer.joblib`
   - `model_feature_columns.joblib`
   - `label_encoder.joblib`

2. **Verify model files**:
   ```bash
   python validate_models.py
   ```

#### Step 8: Set Up Environment Variables
Create a `.env` file in the `python-backend` directory:
```bash
# Flask Configuration
FLASK_ENV=development
FLASK_DEBUG=1
LOG_LEVEL=INFO
PORT=5000
HOST=0.0.0.0

# File Paths
DATA_PATH=../data
MODELS_PATH=./models

# CORS Configuration
FRONTEND_URL=http://localhost:3000
BACKEND_URL=http://localhost:3001

# Email Configuration (Optional)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
EMAIL_USE_TLS=true

# Streaming Configuration
STREAMING_INTERVAL=30
API_RATE_LIMIT=100
API_TIMEOUT=30
```

#### Step 9: Run the Application
```bash
python app.py
```

The server will start on `http://localhost:5000`

### Method 2: Docker Setup

#### Step 1: Build Docker Image
```bash
cd python-backend
docker build -t python-backend .
```

#### Step 2: Run Docker Container
```bash
docker run -p 5000:5000 \
  -v $(pwd)/data:/app/data \
  -v $(pwd)/models:/app/models \
  -e FLASK_ENV=development \
  python-backend
```

#### Step 3: Using Docker Compose (Recommended)
From the project root directory:
```bash
docker-compose up python-backend
```

### Method 3: Production Deployment

#### Step 1: Install Production Dependencies
```bash
pip install -r requirements.txt
pip install gunicorn  # WSGI server for production
```

#### Step 2: Configure Production Environment
Create a production `.env` file:
```bash
FLASK_ENV=production
FLASK_DEBUG=0
LOG_LEVEL=WARNING
PORT=5000
HOST=0.0.0.0

# Production database and file paths
DATA_PATH=/app/data
MODELS_PATH=/app/models

# Production CORS settings
FRONTEND_URL=https://your-frontend-domain.com
CORS_ORIGINS=https://your-frontend-domain.com,https://api.your-domain.com

# Production email settings
EMAIL_HOST=your-smtp-server.com
EMAIL_PORT=587
EMAIL_USER=production-email@your-domain.com
EMAIL_PASSWORD=secure-app-password
```

#### Step 3: Run with Gunicorn
```bash
gunicorn --bind 0.0.0.0:5000 --workers 4 app:app
```

## Configuration Guide

### Environment Variables Reference

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `FLASK_ENV` | No | `development` | Flask environment mode |
| `FLASK_DEBUG` | No | `1` | Enable/disable debug mode |
| `LOG_LEVEL` | No | `INFO` | Logging verbosity level |
| `PORT` | No | `5000` | Server port number |
| `HOST` | No | `0.0.0.0` | Server host address |
| `DATA_PATH` | No | `../data` | Path to CSV data files |
| `MODELS_PATH` | No | `./models` | Path to ML model files |
| `FRONTEND_URL` | No | `http://localhost:3000` | Frontend application URL |
| `BACKEND_URL` | No | `http://localhost:3001` | Backend API URL |
| `CORS_ORIGINS` | No | Auto-detected | Comma-separated allowed origins |
| `EMAIL_HOST` | No | `smtp.gmail.com` | SMTP server hostname |
| `EMAIL_PORT` | No | `587` | SMTP server port |
| `EMAIL_USER` | No | None | Email username for notifications |
| `EMAIL_PASSWORD` | No | None | Email password/app password |
| `EMAIL_USE_TLS` | No | `true` | Use TLS encryption for email |
| `STREAMING_INTERVAL` | No | `30` | Data streaming interval (seconds) |
| `API_RATE_LIMIT` | No | `100` | API request rate limit |
| `API_TIMEOUT` | No | `30` | API request timeout (seconds) |

### Email Configuration

#### Gmail Setup
1. **Enable 2-Factor Authentication** on your Gmail account
2. **Generate App Password**:
   - Go to Google Account settings
   - Security → 2-Step Verification → App passwords
   - Generate password for "Mail"
3. **Use App Password** in `EMAIL_PASSWORD` environment variable

#### Other Email Providers
- **Outlook**: Use `smtp-mail.outlook.com:587`
- **Yahoo**: Use `smtp.mail.yahoo.com:587`
- **Custom SMTP**: Configure `EMAIL_HOST` and `EMAIL_PORT`

### File Structure Requirements

```
python-backend/
├── app.py                          # Main Flask application
├── data_streamer.py               # Data streaming service
├── streaming_api.py               # Streaming API endpoints
├── data_utils.py                  # Data processing utilities
├── requirements.txt               # Python dependencies
├── .env                          # Environment variables
├── models/                       # ML model artifacts
│   ├── withdrawal_predictor_xgb.joblib
│   ├── hotspot_clusterer.joblib
│   ├── model_feature_columns.joblib
│   └── label_encoder.joblib
├── data/                         # CSV data files
│   ├── cybercrime_complaints.csv
│   └── cybercrime_complaints_complex.csv
└── logs/                         # Application logs (auto-created)
```

## Verification and Testing

### Step 1: Health Check
```bash
curl http://localhost:5000/
```

Expected response:
```json
{
  "service": "MHA Predictive Analytics API",
  "status": "running",
  "version": "1.0.0",
  "ml_models_loaded": true,
  "hotspots_available": true
}
```

### Step 2: Test API Endpoints
```bash
# Test hotspots endpoint
curl http://localhost:5000/api/hotspots

# Test alerts endpoint
curl http://localhost:5000/api/alerts?limit=5

# Test health endpoint
curl http://localhost:5000/api/health
```

### Step 3: Test CORS Configuration
```bash
curl -H "Origin: http://localhost:3000" \
     -H "Access-Control-Request-Method: GET" \
     -H "Access-Control-Request-Headers: Content-Type" \
     -X OPTIONS \
     http://localhost:5000/api/hotspots
```

### Step 4: Validate Data and Models
```bash
# Validate data files
python validate_data_files.py

# Validate model files
python validate_models.py

# Test model loading
python test_model_loading.py
```

## Data Streaming Setup

### Step 1: Configure Data Streamer
The data streamer generates realistic cybercrime complaint data for testing and development.

### Step 2: Run Data Streamer
```bash
# In a separate terminal
python data_streamer.py
```

### Step 3: Control Streaming via API
```bash
# Start streaming
curl -X POST http://localhost:5000/api/streaming/start

# Check status
curl http://localhost:5000/api/streaming/status

# Stop streaming
curl -X POST http://localhost:5000/api/streaming/stop
```

## Integration with Frontend

### Step 1: Update Frontend Configuration
In your frontend `.env.local` file:
```bash
NEXT_PUBLIC_PYTHON_API_URL=http://localhost:5000
```

### Step 2: Test Frontend Integration
1. Start the Python backend: `python app.py`
2. Start the frontend: `npm run dev`
3. Navigate to the dashboard and verify:
   - Hotspots are displayed on the map
   - Alerts are shown in the alerts section
   - No CORS errors in browser console

## Performance Optimization

### Memory Optimization
```bash
# Set Python memory limits
export PYTHONMALLOC=malloc
export MALLOC_ARENA_MAX=2
```

### CPU Optimization
```bash
# Use multiple workers for production
gunicorn --workers 4 --worker-class sync app:app
```

### Caching Configuration
The application includes built-in caching for:
- Hotspot calculations
- Model predictions
- Reverse geocoding results

## Security Considerations

### Production Security Checklist
- [ ] Disable debug mode (`FLASK_DEBUG=0`)
- [ ] Use secure email credentials
- [ ] Configure proper CORS origins
- [ ] Set up HTTPS in production
- [ ] Use environment variables for secrets
- [ ] Enable request logging
- [ ] Set up rate limiting
- [ ] Validate all input parameters

### Network Security
```bash
# Firewall configuration (example for Ubuntu)
sudo ufw allow 5000/tcp
sudo ufw enable
```

## Monitoring and Logging

### Log Files
Logs are written to:
- **Console**: Real-time application logs
- **File**: `logs/app.log` (if configured)

### Log Levels
- `DEBUG`: Detailed debugging information
- `INFO`: General operational messages
- `WARNING`: Warning messages
- `ERROR`: Error messages

### Monitoring Endpoints
- Health check: `GET /api/health`
- Streaming status: `GET /api/streaming/status`
- Model status: Check `ml_models_loaded` in health response

## Backup and Recovery

### Data Backup
```bash
# Backup CSV data files
cp -r data/ backup/data-$(date +%Y%m%d)/

# Backup model files
cp -r models/ backup/models-$(date +%Y%m%d)/
```

### Configuration Backup
```bash
# Backup environment configuration
cp .env backup/env-$(date +%Y%m%d).backup
```

## Updating and Maintenance

### Update Dependencies
```bash
# Update Python packages
pip install --upgrade -r requirements.txt

# Check for security vulnerabilities
pip audit
```

### Update ML Models
1. Stop the application
2. Replace model files in `models/` directory
3. Validate new models: `python validate_models.py`
4. Restart the application

### Update Data Files
1. Add new data to CSV files
2. Restart the application (auto-reloads data)
3. Verify data integrity: `python validate_data_files.py`

## Next Steps

After successful setup:
1. **Integrate with Frontend**: Update frontend to consume Python API endpoints
2. **Configure Monitoring**: Set up application monitoring and alerting
3. **Deploy to Production**: Follow production deployment guidelines
4. **Set Up CI/CD**: Automate testing and deployment processes
5. **Configure Backups**: Set up automated data and configuration backups

## Support

For additional help:
1. Check the [Troubleshooting Guide](TROUBLESHOOTING.md)
2. Review application logs for error details
3. Verify all prerequisites are met
4. Test individual components separately