# Python Backend - ML Predictive Analytics

This directory contains the Python Flask backend that provides machine learning-powered predictive analytics for the cyber fraud dashboard.

## Directory Structure

```
python-backend/
├── app.py                 # Main Flask application
├── data_streamer.py       # Real-time data generation service
├── requirements.txt       # Python dependencies
├── models/               # ML model artifacts directory
│   └── .gitkeep
├── data/                 # CSV data files directory
│   └── .gitkeep
└── README.md            # This file
```

## Setup Instructions

1. Install Python dependencies:
   ```bash
   cd python-backend
   pip install -r requirements.txt
   ```

2. Place ML model artifacts in the `models/` directory:
   - `withdrawal_predictor_xgb.joblib`
   - `hotspot_clusterer.joblib`
   - `model_feature_columns.joblib`
   - `label_encoder.joblib`

3. Place CSV data files in the `data/` directory:
   - `cybercrime_complaints.csv`
   - `cybercrime_complaints_complex.csv`

4. Run the Flask application:
   ```bash
   python app.py
   ```

5. (Optional) Run the data streamer in a separate terminal:
   ```bash
   python data_streamer.py
   ```

## API Endpoints

- `GET /` - Health check endpoint
- `GET /api/hotspots` - Returns predicted hotspot locations with risk scores
- `GET /api/alerts` - Returns intelligent alerts sorted by criticality
- `GET /api/leo/cases` - Law enforcement case management (placeholder)
- `POST /api/leo/case/<case_id>` - Case update functionality

## Environment Variables

- `EMAIL_USER` - Email address for alert notifications
- `EMAIL_PASS` - Email password for SMTP authentication

## Notes

- The Flask app runs on port 5000 by default
- CORS is configured to allow requests from the frontend
- The data streamer updates CSV files with new complaint data
- Model loading failures are handled gracefully with fallback behavior