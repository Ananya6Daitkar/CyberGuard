#!/bin/bash

# Start Python Backend Script
# This script ensures the Python backend starts correctly with proper environment

echo "Starting Python Backend for Cyber Fraud Dashboard..."

# Navigate to the python-backend directory
cd "$(dirname "$0")"

# Activate virtual environment
echo "Activating virtual environment..."
source venv/bin/activate

# Check if required packages are installed
echo "Checking dependencies..."
python -c "import flask, pandas, numpy, joblib, xgboost, sklearn; print('✓ All dependencies available')" || {
    echo "❌ Missing dependencies. Installing..."
    pip install Flask Flask-CORS pandas numpy scikit-learn xgboost joblib requests
}

# Check if model files exist
echo "Checking model files..."
if [ ! -f "models/withdrawal_predictor_xgb.joblib" ]; then
    echo "❌ Missing model files. Please ensure all .joblib files are in the models/ directory"
    exit 1
fi

# Check if data files exist
echo "Checking data files..."
if [ ! -f "../data/cybercrime_complaints_complex.csv" ]; then
    echo "❌ Missing data files. Please ensure CSV files are in the data/ directory"
    exit 1
fi

echo "✓ All checks passed. Starting Flask server..."

# Start the Flask application
python app.py