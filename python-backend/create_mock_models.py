#!/usr/bin/env python3
"""
Create mock ML model artifacts for development testing.
This script generates placeholder joblib files that provide basic functionality
without requiring trained models.
"""

import os
import sys
import pickle
from pathlib import Path

# Import mock model classes
from mock_models import MockXGBoostPredictor, MockClusterer, MockLabelEncoder, create_mock_feature_columns

# Try to import joblib, fall back to pickle if not available
try:
    import joblib
    USE_JOBLIB = True
    print("Using joblib for model serialization")
except ImportError:
    print("joblib not available, using pickle as fallback")
    USE_JOBLIB = False

def save_model(obj, filepath):
    """Save model object using joblib or pickle."""
    if USE_JOBLIB:
        joblib.dump(obj, filepath)
    else:
        with open(filepath, 'wb') as f:
            pickle.dump(obj, f)
    print(f"✓ Created: {filepath}")

def main():
    """Create all mock model files."""
    print("Creating Mock ML Model Artifacts")
    print("=" * 40)
    
    # Ensure models directory exists
    models_dir = Path(__file__).parent / 'models'
    models_dir.mkdir(exist_ok=True)
    
    print(f"Models directory: {models_dir}")
    
    try:
        # 1. Create mock XGBoost predictor
        print("\n1. Creating withdrawal predictor (XGBoost)...")
        predictor = MockXGBoostPredictor()
        predictor_path = models_dir / 'withdrawal_predictor_xgb.joblib'
        save_model(predictor, predictor_path)
        
        # 2. Create mock clusterer
        print("\n2. Creating hotspot clusterer...")
        clusterer = MockClusterer()
        clusterer_path = models_dir / 'hotspot_clusterer.joblib'
        save_model(clusterer, clusterer_path)
        
        # 3. Create mock feature columns
        print("\n3. Creating feature columns definition...")
        feature_columns = create_mock_feature_columns()
        columns_path = models_dir / 'model_feature_columns.joblib'
        save_model(feature_columns, columns_path)
        print(f"   Features: {len(feature_columns)} columns")
        
        # 4. Create mock label encoder
        print("\n4. Creating label encoder...")
        label_encoder = MockLabelEncoder()
        encoder_path = models_dir / 'label_encoder.joblib'
        save_model(label_encoder, encoder_path)
        print(f"   Classes: {label_encoder.classes_}")
        
        print("\n" + "=" * 40)
        print("✓ All mock model files created successfully!")
        print("\nCreated files:")
        for file_path in [predictor_path, clusterer_path, columns_path, encoder_path]:
            size = file_path.stat().st_size
            print(f"  - {file_path.name} ({size} bytes)")
        
        print("\nThese mock models provide:")
        print("  • Basic prediction functionality for development")
        print("  • Random but consistent outputs for testing")
        print("  • Proper interfaces matching real ML models")
        print("  • Error-free loading and validation")
        
        return True
        
    except Exception as e:
        print(f"\n✗ Error creating mock models: {e}")
        import traceback
        traceback.print_exc()
        return False

if __name__ == '__main__':
    success = main()
    sys.exit(0 if success else 1)