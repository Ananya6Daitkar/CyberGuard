from flask import Flask, jsonify, request
from flask_cors import CORS
import pandas as pd
import numpy as np
import joblib
import requests
import smtplib
from email.mime.text import MIMEText
import xgboost as xgb
import os
import logging
from pathlib import Path

# Configure logging
LOG_FORMAT = os.getenv('LOG_FORMAT', '%(asctime)s - %(name)s - %(levelname)s - %(message)s')
LOG_LEVEL = os.getenv('LOG_LEVEL', 'INFO')

logging.basicConfig(
    level=getattr(logging, LOG_LEVEL.upper(), logging.INFO),
    format=LOG_FORMAT
)
logger = logging.getLogger(__name__)

print("--- Initializing Flask App and Loading Models (XGBoost Version) ---")
app = Flask(__name__)

# Environment-based configuration for file paths
BASE_DIR = Path(__file__).parent
PROJECT_ROOT = BASE_DIR.parent
DATA_DIR = os.getenv('DATA_PATH', str(PROJECT_ROOT / 'data'))
MODELS_DIR = os.getenv('MODELS_PATH', str(BASE_DIR / 'models'))

# Additional environment configuration
FLASK_ENV = os.getenv('FLASK_ENV', 'development')
FLASK_DEBUG = os.getenv('FLASK_DEBUG', '1').lower() in ('1', 'true', 'yes')
LOG_LEVEL = os.getenv('LOG_LEVEL', 'INFO')
STREAMING_INTERVAL = int(os.getenv('STREAMING_INTERVAL', '30'))
API_RATE_LIMIT = int(os.getenv('API_RATE_LIMIT', '100'))
API_TIMEOUT = int(os.getenv('API_TIMEOUT', '30'))

logger.info(f"Base directory: {BASE_DIR}")
logger.info(f"Project root: {PROJECT_ROOT}")
logger.info(f"Data directory: {DATA_DIR}")
logger.info(f"Models directory: {MODELS_DIR}")

# CORS configuration for frontend integration
FRONTEND_URL = os.getenv('FRONTEND_URL', 'http://localhost:3000')
BACKEND_URL = os.getenv('BACKEND_URL', 'http://localhost:3001')
CORS_ORIGINS = os.getenv('CORS_ORIGINS', f'{FRONTEND_URL},{BACKEND_URL}').split(',')

CORS(app, resources={
    r"/api/*": {
        "origins": CORS_ORIGINS + ["http://localhost:3000", "http://127.0.0.1:3000"],
        "methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
        "allow_headers": ["Content-Type", "Authorization"],
        "supports_credentials": True
    }
})

# Email configuration
EMAIL_HOST = os.getenv('EMAIL_HOST', 'smtp.gmail.com')
EMAIL_PORT = int(os.getenv('EMAIL_PORT', '587'))
EMAIL_USER = os.getenv('EMAIL_USER')
EMAIL_PASSWORD = os.getenv('EMAIL_PASSWORD')
EMAIL_USE_TLS = os.getenv('EMAIL_USE_TLS', 'true').lower() in ('true', '1', 'yes')

# --- Load Model Artifacts ---
try:
    model_files = {
        'withdrawal_predictor': os.path.join(MODELS_DIR, 'withdrawal_predictor_xgb.joblib'),
        'hotspot_clusterer': os.path.join(MODELS_DIR, 'hotspot_clusterer.joblib'),
        'model_columns': os.path.join(MODELS_DIR, 'model_feature_columns.joblib'),
        'label_encoder': os.path.join(MODELS_DIR, 'label_encoder.joblib')
    }
    
    logger.info("Loading ML model artifacts...")
    for name, path in model_files.items():
        logger.info(f"  {name}: {path}")
        if not os.path.exists(path):
            logger.warning(f"  Model file not found: {path}")
    
    model = joblib.load(model_files['withdrawal_predictor'])
    clusterer = joblib.load(model_files['hotspot_clusterer'])
    model_columns = joblib.load(model_files['model_columns'])
    le = joblib.load(model_files['label_encoder'])
    
    logger.info("All ML models loaded successfully")

    
    # Import data utilities
    from data_utils import load_fresh_data, get_data_summary
    
    # Configure data file paths
    primary_data_file = os.path.join(DATA_DIR, 'cybercrime_complaints_complex.csv')
    fallback_data_file = os.path.join(DATA_DIR, 'cybercrime_complaints.csv')
    
    logger.info(f"Loading data files:")
    logger.info(f"  Primary: {primary_data_file}")
    logger.info(f"  Fallback: {fallback_data_file}")
    
    # Load data with validation and error handling
    df_full, load_messages = load_fresh_data(primary_data_file, fallback_data_file)
    
    # Log load results
    for message in load_messages:
        logger.info(f"Data loading: {message}")
    
    if df_full is not None:
        summary = get_data_summary(df_full)
        logger.info(f"Successfully loaded {summary['total_rows']} rows of data")
        logger.info(f"Date range: {summary['date_range']['earliest']} to {summary['date_range']['latest']}")
        MODEL_LOADED = True
        logger.info("Models and data loaded successfully - ML features enabled")
    else:
        logger.error("Could not load any cybercrime data files - ML features will be disabled")
        MODEL_LOADED = False

except FileNotFoundError as e:
    logger.error(f"Could not load required model files: {e}")
    logger.error("Please ensure all model files are present in the models directory")
    logger.error(f"Expected files: {list(model_files.values())}")
    model = clusterer = model_columns = le = df_full = None
    MODEL_LOADED = False
except Exception as e:
    logger.error(f"Unexpected error during model initialization: {e}")
    logger.exception("Full traceback:")
    model = clusterer = model_columns = le = df_full = None
    MODEL_LOADED = False

# --- Pre-calculate Hotspot Center Locations ---
hotspot_centers = {}
if clusterer is not None and df_full is not None:
    try:
        logger.info("Pre-calculating hotspot center locations...")
        # Make a copy to avoid SettingWithCopyWarning
        df_copy = df_full.copy()
        df_copy['hotspot_zone_id'] = clusterer.fit_predict(np.radians(df_copy[['withdrawal_lat', 'withdrawal_lon']].values))
        df_hotspots = df_copy[df_copy['hotspot_zone_id'] != -1]
        hotspot_centers = df_hotspots.groupby('hotspot_zone_id')[['withdrawal_lat', 'withdrawal_lon']].mean().to_dict('index')
        logger.info(f"Pre-calculated centers for {len(hotspot_centers)} hotspots")
    except Exception as e:
        logger.error(f"Failed to calculate hotspot centers: {e}")
        hotspot_centers = {}
else:
    logger.warning("Skipping hotspot calculation - models or data not available")

# --- Helper function for reverse geocoding ---
def get_location_name(lat, lon, lang_code='en'):
    """Calls the Nominatim API with a language preference."""
    try:
        url = f"https://nominatim.openstreetmap.org/reverse?format=json&lat={lat}&lon={lon}&zoom=14"
        headers = { 'User-Agent': 'SIH-MHA-Dashboard/1.0', 'Accept-Language': lang_code }
        response = requests.get(url, headers=headers, timeout=5)
        response.raise_for_status()
        data = response.json()
        address = data.get('address', {})
        name = address.get('suburb') or address.get('neighbourhood') or address.get('city_district') or "Unknown Area"
        city = address.get('city') or address.get('state_district') or ""
        return f"{name}, {city}"
    except requests.RequestException as e:
        logger.warning(f"Reverse geocoding API request failed: {e}")
        return "Location Unavailable"
    except Exception as e:
        logger.error(f"Reverse geocoding failed: {e}")
        return "N/A"

# --- API Endpoints ---
@app.route('/')
def index():
    """Health check endpoint."""
    status = {
        "service": "MHA Predictive Analytics API",
        "status": "running",
        "version": "1.0.0",
        "ml_models_loaded": MODEL_LOADED,
        "hotspots_available": len(hotspot_centers) > 0 if MODEL_LOADED else False
    }
    return jsonify(status)

@app.route('/api/health', methods=['GET'])
def health_check():
    """Detailed health check for monitoring."""
    try:
        health_status = {
            "status": "healthy" if MODEL_LOADED else "degraded",
            "timestamp": pd.Timestamp.now().isoformat(),
            "components": {
                "ml_models": "loaded" if MODEL_LOADED else "failed",
                "data_files": "loaded" if df_full is not None else "failed",
                "hotspot_calculation": "available" if hotspot_centers else "unavailable"
            },
            "metrics": {
                "hotspot_count": len(hotspot_centers),
                "data_rows": len(df_full) if df_full is not None else 0
            }
        }
        return jsonify(health_status), 200 if MODEL_LOADED else 503
    except Exception as e:
        logger.error(f"Health check failed: {e}")
        return jsonify({"status": "error", "message": str(e)}), 500

@app.route('/api/cors-test', methods=['GET', 'POST', 'OPTIONS'])
def cors_test():
    """Test endpoint to verify CORS configuration."""
    try:
        logger.info(f"CORS test endpoint called with method: {request.method}")
        logger.info(f"Origin header: {request.headers.get('Origin', 'None')}")
        
        response_data = {
            "message": "CORS test successful",
            "method": request.method,
            "origin": request.headers.get('Origin', 'None'),
            "timestamp": pd.Timestamp.now().isoformat(),
            "headers_received": dict(request.headers)
        }
        
        if request.method == 'POST':
            try:
                data = request.get_json()
                response_data["received_data"] = data
            except Exception as e:
                response_data["json_error"] = str(e)
        
        return jsonify(response_data)
        
    except Exception as e:
        logger.error(f"CORS test failed: {e}")
        return jsonify({"error": "CORS test failed", "message": str(e)}), 500

@app.route('/api/hotspots', methods=['GET'])
def get_hotspots():
    """Get predicted cybercrime hotspots with risk scores."""
    try:
        logger.info("Hotspots endpoint called")
        
        if not MODEL_LOADED:
            logger.warning("Hotspots requested but ML models not loaded")
            return jsonify({
                "error": "ML models not available", 
                "message": "Hotspot prediction requires ML models to be loaded",
                "fallback": True,
                "data": []
            }), 503
            
        if not hotspot_centers:
            logger.warning("Hotspots requested but no hotspot centers calculated")
            return jsonify({
                "error": "Hotspots not calculated", 
                "message": "Hotspot centers could not be calculated from available data",
                "fallback": True,
                "data": []
            }), 503
            
        hotspot_list = []
        for zone_id, coords in hotspot_centers.items():
            try:
                hotspot = {
                    "id": int(zone_id), 
                    "lat": float(coords['withdrawal_lat']), 
                    "lng": float(coords['withdrawal_lon']), 
                    "risk": float(np.random.uniform(0.5, 1.0))
                }
                hotspot_list.append(hotspot)
            except (KeyError, ValueError, TypeError) as e:
                logger.warning(f"Skipping invalid hotspot {zone_id}: {e}")
                continue
                
        logger.info(f"Returning {len(hotspot_list)} hotspots")
        return jsonify(hotspot_list)
        
    except Exception as e:
        logger.error(f"Error in get_hotspots: {e}")
        logger.exception("Full traceback:")
        return jsonify({
            "error": "Internal server error",
            "message": "Failed to generate hotspots",
            "fallback": True,
            "data": []
        }), 500

@app.route('/api/alerts', methods=['GET'])
def get_alerts():
    """Generate intelligent alerts based on ML predictions."""
    try:
        lang = request.args.get('lang', 'en')
        limit = min(int(request.args.get('limit', 10)), 50)  # Max 50 alerts
        
        logger.info(f"Alerts endpoint called with lang={lang}, limit={limit}")
        
        if not MODEL_LOADED or model is None or df_full is None:
            logger.warning("Alerts requested but ML models or data not available")
            return jsonify({
                "error": "ML models not available",
                "message": "Alert generation requires ML models and data to be loaded",
                "fallback": True,
                "data": []
            }), 503

        if len(df_full) == 0:
            logger.warning("No data available for alert generation")
            return jsonify({
                "error": "No data available",
                "message": "Cannot generate alerts without complaint data",
                "fallback": True,
                "data": []
            }), 503

        # Get recent complaints for prediction
        recent_complaints = df_full.sort_values(by='timestamp', ascending=False).head(100)
        logger.info(f"Processing {len(recent_complaints)} recent complaints for alerts")
        
        if len(recent_complaints) == 0:
            logger.warning("No recent complaints found")
            return jsonify([])

        # Prepare features for prediction
        df_predict = recent_complaints.copy()
        df_predict['hour_of_day'] = df_predict['timestamp'].dt.hour
        df_predict['day_of_week'] = df_predict['timestamp'].dt.dayofweek
        
        # Handle categorical encoding with error checking
        try:
            df_predict = pd.get_dummies(df_predict, columns=['crime_type', 'city'])
            df_predict_aligned = df_predict.reindex(columns=model_columns, fill_value=0)
        except Exception as e:
            logger.error(f"Feature engineering failed: {e}")
            return jsonify({
                "error": "Feature processing failed",
                "message": "Could not process complaint data for prediction",
                "fallback": True,
                "data": []
            }), 500

        # Generate predictions
        try:
            encoded_predictions = model.predict(df_predict_aligned)
            original_predictions = le.inverse_transform(encoded_predictions)
            prediction_proba = model.predict_proba(df_predict_aligned)
            logger.info(f"Generated {len(encoded_predictions)} predictions")
        except Exception as e:
            logger.error(f"ML prediction failed: {e}")
            return jsonify({
                "error": "Prediction failed",
                "message": "ML model prediction encountered an error",
                "fallback": True,
                "data": []
            }), 500

        # Aggregate predictions into alerts
        alert_counts = pd.Series(original_predictions).value_counts()
        alerts = []
        
        for zone_id, count in alert_counts.items():
            try:
                if zone_id not in hotspot_centers:
                    logger.debug(f"Skipping zone {zone_id} - not in hotspot centers")
                    continue
                    
                lat = float(hotspot_centers[zone_id]['withdrawal_lat'])
                lon = float(hotspot_centers[zone_id]['withdrawal_lon'])
                
                # Get location name with error handling
                try:
                    location_name = get_location_name(lat, lon, lang)
                except Exception as e:
                    logger.warning(f"Location name lookup failed for zone {zone_id}: {e}")
                    location_name = f"Zone {zone_id}"

                # Calculate confidence score
                try:
                    encoded_label = le.transform([zone_id])[0]
                    relevant_indices = [i for i, pred in enumerate(original_predictions) if pred == zone_id]
                    if relevant_indices:
                        avg_confidence = np.mean([prediction_proba[i][encoded_label] for i in relevant_indices])
                    else:
                        avg_confidence = 0.5  # Default confidence
                except Exception as e:
                    logger.warning(f"Confidence calculation failed for zone {zone_id}: {e}")
                    avg_confidence = 0.5

                alert = {
                    "zone_id": int(zone_id),
                    "human_readable_location": location_name,
                    "lat": lat,
                    "lng": lon,
                    "criticality_score": max(0, min(100, round(float(avg_confidence) * 100))),
                    "recent_complaints": int(count)
                }
                alerts.append(alert)
                
            except Exception as e:
                logger.warning(f"Failed to process alert for zone {zone_id}: {e}")
                continue

        # Sort and limit alerts
        sorted_alerts = sorted(alerts, key=lambda k: k['criticality_score'], reverse=True)
        final_alerts = sorted_alerts[:limit]
        
        logger.info(f"Returning {len(final_alerts)} alerts (from {len(alerts)} generated)")
        return jsonify(final_alerts)
        
    except Exception as e:
        logger.error(f"Error in get_alerts: {e}")
        logger.exception("Full traceback:")
        return jsonify({
            "error": "Internal server error",
            "message": "Failed to generate alerts",
            "fallback": True,
            "data": []
        }), 500

@app.route('/api/leo/cases', methods=['GET'])
def get_leo_cases():
    """Get law enforcement cases (placeholder implementation)."""
    try:
        logger.info("LEO cases endpoint called")
        # Placeholder data for future implementation
        cases = [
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
        return jsonify(cases)
    except Exception as e:
        logger.error(f"Error in get_leo_cases: {e}")
        return jsonify({
            "error": "Failed to retrieve cases",
            "message": str(e)
        }), 500

@app.route('/api/leo/case/<case_id>', methods=['GET', 'POST'])
def manage_case(case_id):
    """Manage individual law enforcement case."""
    try:
        logger.info(f"LEO case management called for case {case_id}, method: {request.method}")
        
        if not case_id or not case_id.strip():
            return jsonify({
                "error": "Invalid case ID",
                "message": "Case ID cannot be empty"
            }), 400
            
        if request.method == 'GET':
            # Placeholder for fetching case details
            case_details = {
                "case_id": case_id,
                "status": "Active",
                "details": f"Detailed information for case {case_id}",
                "created_date": "2024-01-15",
                "last_updated": pd.Timestamp.now().isoformat(),
                "assigned_officer": "Officer Smith",
                "evidence_count": 3,
                "witness_count": 2
            }
            return jsonify(case_details)
            
        elif request.method == 'POST':
            # Placeholder for updating a case
            try:
                update_data = request.get_json()
                if not update_data:
                    return jsonify({
                        "error": "No update data provided",
                        "message": "Request body must contain JSON data"
                    }), 400
                    
                logger.info(f"Updating case {case_id} with: {update_data}")
                
                # Validate update data
                allowed_fields = ['status', 'notes', 'assigned_officer', 'priority']
                invalid_fields = [field for field in update_data.keys() if field not in allowed_fields]
                if invalid_fields:
                    return jsonify({
                        "error": "Invalid fields in update",
                        "message": f"Fields not allowed: {invalid_fields}",
                        "allowed_fields": allowed_fields
                    }), 400
                
                response = {
                    "status": "success", 
                    "case_id": case_id,
                    "updated_fields": list(update_data.keys()),
                    "timestamp": pd.Timestamp.now().isoformat()
                }
                return jsonify(response)
                
            except Exception as e:
                logger.error(f"Error processing case update: {e}")
                return jsonify({
                    "error": "Update failed",
                    "message": str(e)
                }), 500
                
    except Exception as e:
        logger.error(f"Error in manage_case: {e}")
        return jsonify({
            "error": "Case management failed",
            "message": str(e)
        }), 500


def send_alert_email(alert_data):
    """Send email notification for high-priority alerts."""
    try:
        if not EMAIL_USER or not EMAIL_PASSWORD:
            logger.warning("Email credentials not configured - skipping email notification")
            return False

        if not alert_data or 'zone_id' not in alert_data:
            logger.error("Invalid alert data provided for email notification")
            return False

        # Create email content
        subject = f"CRITICAL: Cybercrime Hotspot Alert - Zone {alert_data['zone_id']}"
        body = f"""
High-risk cybercrime zone detected:

Zone ID: {alert_data['zone_id']}
Location: {alert_data.get('human_readable_location', 'Unknown')}
Criticality Score: {alert_data.get('criticality_score', 'N/A')}
Recent Complaints: {alert_data.get('recent_complaints', 'N/A')}
Coordinates: {alert_data.get('lat', 'N/A')}, {alert_data.get('lng', 'N/A')}

Timestamp: {pd.Timestamp.now().isoformat()}

This is an automated alert from the MHA Predictive Analytics System.
"""

        msg = MIMEText(body)
        msg['Subject'] = subject
        msg['From'] = EMAIL_USER
        msg['To'] = EMAIL_USER  # In production, this should be configurable

        # Send email
        with smtplib.SMTP(EMAIL_HOST, EMAIL_PORT) as server:
            if EMAIL_USE_TLS:
                server.starttls()
            server.login(EMAIL_USER, EMAIL_PASSWORD)
            server.send_message(msg)
            
        logger.info(f"Alert email sent successfully for zone {alert_data['zone_id']}")
        return True
        
    except smtplib.SMTPAuthenticationError as e:
        logger.error(f"Email authentication failed: {e}")
        return False
    except smtplib.SMTPException as e:
        logger.error(f"SMTP error sending email: {e}")
        return False
    except Exception as e:
        logger.error(f"Unexpected error sending email: {e}")
        logger.exception("Full traceback:")
        return False

# Add error handler for 404 errors
@app.errorhandler(404)
def not_found(error):
    """Handle 404 errors."""
    logger.warning(f"404 error: {request.url}")
    return jsonify({
        "error": "Endpoint not found",
        "message": f"The requested endpoint {request.path} does not exist",
        "available_endpoints": [
            "/",
            "/api/health",
            "/api/hotspots",
            "/api/alerts",
            "/api/leo/cases",
            "/api/leo/case/<case_id>"
        ]
    }), 404

# Add error handler for 500 errors
@app.errorhandler(500)
def internal_error(error):
    """Handle 500 errors."""
    logger.error(f"500 error: {error}")
    return jsonify({
        "error": "Internal server error",
        "message": "An unexpected error occurred on the server"
    }), 500

# Add CORS preflight handler
@app.before_request
def handle_preflight():
    """Handle CORS preflight requests."""
    if request.method == "OPTIONS":
        response = jsonify({})
        response.headers.add("Access-Control-Allow-Origin", request.headers.get('Origin', '*'))
        response.headers.add('Access-Control-Allow-Headers', "Content-Type,Authorization")
        response.headers.add('Access-Control-Allow-Methods', "GET,PUT,POST,DELETE,OPTIONS")
        response.headers.add('Access-Control-Allow-Credentials', 'true')
        return response

# Add CORS headers to all responses
@app.after_request
def after_request(response):
    """Add CORS headers to all responses."""
    origin = request.headers.get('Origin')
    if origin:
        response.headers.add('Access-Control-Allow-Origin', origin)
    response.headers.add('Access-Control-Allow-Headers', "Content-Type,Authorization")
    response.headers.add('Access-Control-Allow-Methods', "GET,PUT,POST,DELETE,OPTIONS")
    response.headers.add('Access-Control-Allow-Credentials', 'true')
    return response

# Register streaming API endpoints
try:
    from streaming_api import register_streaming_api
    register_streaming_api(app)
    logger.info("Streaming API endpoints registered successfully")
except ImportError as e:
    logger.warning(f"Could not import streaming API: {e}")
except Exception as e:
    logger.error(f"Error registering streaming API: {e}")

# --- Run the App ---
if __name__ == '__main__':
    port = int(os.getenv('PORT', '8000'))  # Changed default port to 8000 to avoid conflicts
    host = os.getenv('HOST', '0.0.0.0')
    
    print(f"Starting Flask server on {host}:{port}...")
    print("Available streaming endpoints:")
    print("  GET  /api/streaming/status")
    print("  GET  /api/streaming/statistics")
    print("  POST /api/streaming/start")
    print("  POST /api/streaming/stop")
    print("  POST /api/streaming/restart")
    print("  GET  /api/streaming/config")
    print("  PUT  /api/streaming/config")
    print("  POST /api/streaming/config/validate")
    print("  GET  /api/streaming/health")
    
    app.run(debug=FLASK_DEBUG, host=host, port=port)