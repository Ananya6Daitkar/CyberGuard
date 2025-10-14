# Python Backend API Documentation

## Overview

The Python Flask backend provides machine learning-powered predictive analytics for the cyber fraud dashboard. It offers hotspot prediction, intelligent alerting, and real-time data processing capabilities.

**Base URL:** `http://localhost:5000`  
**Version:** 1.0.0  
**Content-Type:** `application/json`

## Authentication

Currently, no authentication is required for API endpoints. All endpoints are publicly accessible.

## CORS Configuration

The API supports cross-origin requests from:
- `http://localhost:3000` (Frontend development server)
- `http://127.0.0.1:3000` (Alternative localhost)
- Additional origins can be configured via `CORS_ORIGINS` environment variable

## API Endpoints

### Health Check Endpoints

#### GET `/`
Basic health check endpoint.

**Response:**
```json
{
  "service": "MHA Predictive Analytics API",
  "status": "running",
  "version": "1.0.0",
  "ml_models_loaded": true,
  "hotspots_available": true
}
```

#### GET `/api/health`
Detailed health check for monitoring and diagnostics.

**Response (Healthy):**
```json
{
  "status": "healthy",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "components": {
    "ml_models": "loaded",
    "data_files": "loaded",
    "hotspot_calculation": "available"
  },
  "metrics": {
    "hotspot_count": 15,
    "data_rows": 1250
  }
}
```

**Response (Degraded):**
```json
{
  "status": "degraded",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "components": {
    "ml_models": "failed",
    "data_files": "failed",
    "hotspot_calculation": "unavailable"
  },
  "metrics": {
    "hotspot_count": 0,
    "data_rows": 0
  }
}
```

**Status Codes:**
- `200` - Service healthy
- `503` - Service degraded (models not loaded)

### Predictive Analytics Endpoints

#### GET `/api/hotspots`
Returns predicted cybercrime hotspot locations with risk scores.

**Response:**
```json
[
  {
    "id": 1,
    "lat": 28.6139,
    "lng": 77.2090,
    "risk": 0.85
  },
  {
    "id": 2,
    "lat": 19.0760,
    "lng": 72.8777,
    "risk": 0.72
  }
]
```

**Error Response (Models Not Available):**
```json
{
  "error": "ML models not available",
  "message": "Hotspot prediction requires ML models to be loaded",
  "fallback": true,
  "data": []
}
```

**Status Codes:**
- `200` - Success
- `503` - ML models not available
- `500` - Internal server error

#### GET `/api/alerts`
Generates intelligent alerts based on ML predictions.

**Query Parameters:**
- `lang` (optional): Language code for location names (default: "en")
- `limit` (optional): Maximum number of alerts to return (default: 10, max: 50)

**Example Request:**
```
GET /api/alerts?lang=en&limit=5
```

**Response:**
```json
[
  {
    "zone_id": 3,
    "human_readable_location": "Connaught Place, New Delhi",
    "lat": 28.6315,
    "lng": 77.2167,
    "criticality_score": 95,
    "recent_complaints": 12
  },
  {
    "zone_id": 7,
    "human_readable_location": "Bandra West, Mumbai",
    "lat": 19.0596,
    "lng": 72.8295,
    "criticality_score": 78,
    "recent_complaints": 8
  }
]
```

**Error Response:**
```json
{
  "error": "ML models not available",
  "message": "Alert generation requires ML models and data to be loaded",
  "fallback": true,
  "data": []
}
```

**Status Codes:**
- `200` - Success
- `503` - ML models or data not available
- `500` - Internal server error

### Law Enforcement Endpoints

#### GET `/api/leo/cases`
Retrieves list of law enforcement cases (placeholder implementation).

**Response:**
```json
[
  {
    "case_id": "123-ABC",
    "status": "Active",
    "summary": "Phishing scam investigation",
    "created_date": "2024-01-15",
    "priority": "High"
  },
  {
    "case_id": "456-DEF",
    "status": "Under Review",
    "summary": "UPI fraud case",
    "created_date": "2024-01-14",
    "priority": "Medium"
  }
]
```

#### GET `/api/leo/case/<case_id>`
Retrieves details for a specific case.

**Path Parameters:**
- `case_id`: Unique identifier for the case

**Response:**
```json
{
  "case_id": "123-ABC",
  "status": "Active",
  "details": "Detailed information for case 123-ABC",
  "created_date": "2024-01-15",
  "last_updated": "2024-01-15T10:30:00.000Z",
  "assigned_officer": "Officer Smith",
  "evidence_count": 3,
  "witness_count": 2
}
```

#### POST `/api/leo/case/<case_id>`
Updates a specific case.

**Path Parameters:**
- `case_id`: Unique identifier for the case

**Request Body:**
```json
{
  "status": "Under Investigation",
  "notes": "Additional investigation notes",
  "assigned_officer": "Officer Johnson",
  "priority": "High"
}
```

**Allowed Fields:**
- `status`: Case status
- `notes`: Investigation notes
- `assigned_officer`: Assigned officer name
- `priority`: Case priority level

**Response:**
```json
{
  "status": "success",
  "case_id": "123-ABC",
  "updated_fields": ["status", "notes"],
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

**Error Response:**
```json
{
  "error": "Invalid fields in update",
  "message": "Fields not allowed: ['invalid_field']",
  "allowed_fields": ["status", "notes", "assigned_officer", "priority"]
}
```

### Data Streaming Endpoints

#### GET `/api/streaming/status`
Returns current status of the data streaming service.

#### GET `/api/streaming/statistics`
Returns streaming statistics and metrics.

#### POST `/api/streaming/start`
Starts the data streaming service.

#### POST `/api/streaming/stop`
Stops the data streaming service.

#### POST `/api/streaming/restart`
Restarts the data streaming service.

#### GET `/api/streaming/config`
Returns current streaming configuration.

#### PUT `/api/streaming/config`
Updates streaming configuration.

#### POST `/api/streaming/config/validate`
Validates streaming configuration.

#### GET `/api/streaming/health`
Returns health status of streaming components.

### Utility Endpoints

#### GET/POST `/api/cors-test`
Test endpoint to verify CORS configuration.

**Response:**
```json
{
  "message": "CORS test successful",
  "method": "GET",
  "origin": "http://localhost:3000",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "headers_received": {
    "Origin": "http://localhost:3000",
    "User-Agent": "Mozilla/5.0..."
  }
}
```

## Error Handling

### Standard Error Response Format

```json
{
  "error": "Error type",
  "message": "Detailed error message",
  "fallback": true,
  "data": []
}
```

### Common HTTP Status Codes

- `200` - Success
- `400` - Bad Request (invalid parameters)
- `404` - Not Found (endpoint doesn't exist)
- `500` - Internal Server Error
- `503` - Service Unavailable (models not loaded)

### Error Types

1. **ML Models Not Available**: When machine learning models fail to load
2. **Data Not Available**: When CSV data files cannot be loaded
3. **Feature Processing Failed**: When data preprocessing encounters errors
4. **Prediction Failed**: When ML model prediction fails
5. **Invalid Parameters**: When request parameters are invalid

## Rate Limiting

Current implementation does not enforce rate limiting, but it can be configured via the `API_RATE_LIMIT` environment variable (default: 100 requests).

## Monitoring and Logging

### Log Levels
- `DEBUG`: Detailed debugging information
- `INFO`: General operational messages
- `WARNING`: Warning messages for non-critical issues
- `ERROR`: Error messages for failures

### Log Format
```
%(asctime)s - %(name)s - %(levelname)s - %(message)s
```

### Key Metrics to Monitor
- Model loading success/failure
- API response times
- Error rates by endpoint
- Data processing success rates
- Hotspot calculation performance

## Configuration

### Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `FLASK_ENV` | `development` | Flask environment |
| `FLASK_DEBUG` | `1` | Enable debug mode |
| `LOG_LEVEL` | `INFO` | Logging level |
| `PORT` | `5000` | Server port |
| `HOST` | `0.0.0.0` | Server host |
| `DATA_PATH` | `../data` | Path to CSV data files |
| `MODELS_PATH` | `./models` | Path to ML model files |
| `FRONTEND_URL` | `http://localhost:3000` | Frontend URL for CORS |
| `CORS_ORIGINS` | Auto-detected | Allowed CORS origins |
| `EMAIL_HOST` | `smtp.gmail.com` | SMTP server host |
| `EMAIL_PORT` | `587` | SMTP server port |
| `EMAIL_USER` | None | Email username |
| `EMAIL_PASSWORD` | None | Email password |
| `EMAIL_USE_TLS` | `true` | Use TLS for email |
| `STREAMING_INTERVAL` | `30` | Data streaming interval (seconds) |
| `API_RATE_LIMIT` | `100` | API rate limit |
| `API_TIMEOUT` | `30` | API timeout (seconds) |

## Data Models

### Required CSV Data Structure

**cybercrime_complaints.csv / cybercrime_complaints_complex.csv:**
```csv
timestamp,city,crime_type,amount_stolen,complainant_lat,complainant_lon,withdrawal_lat,withdrawal_lon
2024-01-15 10:30:00,Delhi,Phishing,50000,28.6139,77.2090,28.6315,77.2167
```

### Required ML Model Files

1. **withdrawal_predictor_xgb.joblib**: Main XGBoost prediction model
2. **hotspot_clusterer.joblib**: Clustering algorithm for hotspot detection
3. **model_feature_columns.joblib**: Feature column definitions
4. **label_encoder.joblib**: Label encoding mappings

## Integration Examples

### Frontend Integration (JavaScript)

```javascript
// Fetch hotspots
const response = await fetch('http://localhost:5000/api/hotspots');
const hotspots = await response.json();

// Fetch alerts with parameters
const alertsResponse = await fetch('http://localhost:5000/api/alerts?limit=5&lang=en');
const alerts = await alertsResponse.json();

// Update case
const updateResponse = await fetch(`http://localhost:5000/api/leo/case/123-ABC`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    status: 'Under Investigation',
    notes: 'New evidence found'
  })
});
```

### Error Handling Example

```javascript
try {
  const response = await fetch('http://localhost:5000/api/hotspots');
  
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
  }
  
  const data = await response.json();
  
  if (data.error) {
    // Handle API error
    console.warn('API Error:', data.message);
    if (data.fallback) {
      // Use fallback data
      return data.data || [];
    }
  }
  
  return data;
} catch (error) {
  console.error('Network Error:', error);
  // Handle network error
}
```

## Troubleshooting

See the [Troubleshooting Guide](TROUBLESHOOTING.md) for common issues and solutions.