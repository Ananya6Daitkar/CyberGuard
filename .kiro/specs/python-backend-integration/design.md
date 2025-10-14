# Design Document

## Overview

The Python backend integration will enhance the existing cyber fraud dashboard with machine learning-powered predictive analytics. The design involves integrating a Flask-based Python backend that provides hotspot prediction, intelligent alerting, and real-time data processing capabilities alongside the existing TypeScript backend.

## Architecture

### System Components

```mermaid
graph TB
    A[Frontend Dashboard] --> B[TypeScript Backend]
    A --> C[Python Flask Backend]
    C --> D[ML Models]
    C --> E[CSV Data Files]
    C --> F[Data Streamer]
    B --> G[Existing APIs]
    
    subgraph "Python ML Backend"
        C
        D
        E
        F
    end
    
    subgraph "Existing System"
        A
        B
        G
    end
```

### Integration Strategy

The Python backend will run as a separate service on port 5000, while the existing TypeScript backend continues on its current port. The frontend will make API calls to both backends based on functionality:

- **TypeScript Backend**: Existing dashboard features, user management, basic data operations
- **Python Backend**: ML predictions, hotspot analysis, intelligent alerts, data streaming

## Components and Interfaces

### Python Flask Backend (`app.py`)

**Core Functionality:**
- ML model loading and prediction
- Hotspot clustering and analysis
- Real-time alert generation
- CORS-enabled API endpoints
- Email notification system

**Key Endpoints:**
- `GET /api/hotspots` - Returns predicted hotspot locations with risk scores
- `GET /api/alerts` - Returns intelligent alerts sorted by criticality
- `GET /api/leo/cases` - Law enforcement case management (placeholder)
- `POST /api/leo/case/<case_id>` - Case update functionality

### Data Streamer (`data_streamer.py`)

**Purpose:** Simulates real-time cybercrime complaint data generation

**Features:**
- Configurable data generation intervals
- Realistic complaint patterns based on time of day
- Geographic clustering around known hotspots
- Continuous CSV file updates

### Data Models

**Hotspot Model:**
```typescript
interface Hotspot {
  id: number;
  lat: number;
  lng: number;
  risk: number; // 0.0 to 1.0
}
```

**Alert Model:**
```typescript
interface Alert {
  zone_id: number;
  human_readable_location: string;
  lat: number;
  lng: number;
  criticality_score: number; // 0-100
  recent_complaints: number;
}
```

**Complaint Data Structure:**
```typescript
interface ComplaintData {
  timestamp: string;
  city: string;
  crime_type: string;
  amount_stolen: number;
  complainant_lat: number;
  complainant_lon: number;
  withdrawal_lat: number;
  withdrawal_lon: number;
}
```

## Data Flow

### Hotspot Prediction Flow
1. CSV data is loaded and preprocessed
2. ML clustering algorithm identifies hotspot zones
3. Recent complaints are fed through prediction model
4. Hotspot centers are calculated and cached
5. API endpoint returns hotspot data with risk scores

### Alert Generation Flow
1. Recent complaints (last 100) are extracted
2. Feature engineering (hour, day of week, categorical encoding)
3. ML model predicts withdrawal zones
4. Predictions are aggregated by zone with confidence scores
5. Reverse geocoding provides human-readable locations
6. Alerts are sorted by criticality and returned

### Data Streaming Flow
1. Data streamer generates realistic complaint data
2. New entries are appended to CSV files
3. Python backend automatically loads fresh data
4. Updated predictions are available for next API calls

## File Structure Integration

```
project-root/
├── backend/                 # Existing TypeScript backend
├── frontend/               # Existing React frontend
├── data/
│   ├── mockHotspots.ts    # Existing mock data
│   ├── cybercrime_complaints.csv          # New: Basic complaint data
│   └── cybercrime_complaints_complex.csv  # New: Complex complaint data
├── python-backend/         # New: Python ML backend
│   ├── app.py             # Flask application
│   ├── data_streamer.py   # Data generation service
│   ├── requirements.txt   # Python dependencies
│   └── models/            # ML model artifacts
│       ├── withdrawal_predictor_xgb.joblib
│       ├── hotspot_clusterer.joblib
│       ├── model_feature_columns.joblib
│       └── label_encoder.joblib
└── docker-compose.yml     # Updated to include Python service
```

## Error Handling

### Model Loading Failures
- Graceful degradation when ML models fail to load
- Clear error messages indicating missing model files
- Fallback to mock data or basic functionality
- `MODEL_LOADED` flag to control feature availability

### Data Processing Errors
- CSV file validation and error handling
- Timestamp parsing with error recovery
- Geographic coordinate validation
- Missing data imputation strategies

### API Error Responses
- Consistent JSON error format across all endpoints
- Appropriate HTTP status codes
- Detailed error messages for debugging
- CORS handling for cross-origin requests

## Testing Strategy

### Unit Testing
- ML model prediction accuracy tests
- Data preprocessing validation
- API endpoint response format verification
- Error handling scenario testing

### Integration Testing
- Frontend-to-Python backend API communication
- Data flow from CSV files through ML pipeline
- Cross-service communication patterns
- CORS configuration validation

### Performance Testing
- ML model inference speed benchmarks
- Large dataset processing performance
- Concurrent API request handling
- Memory usage optimization

## Security Considerations

### Data Protection
- Sensitive complaint data handling
- Geographic coordinate anonymization
- Email credential management via environment variables
- Input validation and sanitization

### API Security
- CORS configuration for allowed origins
- Request rate limiting considerations
- Input parameter validation
- Error message sanitization

## Deployment Strategy

### Development Environment
- Python backend runs on localhost:5000
- Existing TypeScript backend maintains current port
- Data streamer runs as separate process
- CSV files stored in project data directory

### Production Considerations
- Docker containerization for Python backend
- Environment variable management
- Model artifact deployment strategy
- Data persistence and backup plans

## Dependencies

### Python Requirements
- Flask (web framework)
- Flask-CORS (cross-origin support)
- pandas (data processing)
- numpy (numerical operations)
- scikit-learn (ML algorithms)
- xgboost (gradient boosting)
- joblib (model serialization)
- requests (HTTP client for geocoding)

### Model Artifacts Required
- `withdrawal_predictor_xgb.joblib` - Main prediction model
- `hotspot_clusterer.joblib` - Clustering algorithm
- `model_feature_columns.joblib` - Feature column definitions
- `label_encoder.joblib` - Label encoding mappings