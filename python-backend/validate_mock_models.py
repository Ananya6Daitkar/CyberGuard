#!/usr/bin/env python3
"""
Validate mock ML model artifacts.
This script tests that the mock models can be loaded and provide basic functionality.
"""

import os
import sys
import pickle
from pathlib import Path

# Import mock model classes so pickle can find them
from mock_models import MockXGBoostPredictor, MockClusterer, MockLabelEncoder

def load_model(filepath):
    """Load model using pickle (fallback when joblib not available)."""
    try:
        # Try joblib first
        import joblib
        return joblib.load(filepath)
    except ImportError:
        # Fall back to pickle
        with open(filepath, 'rb') as f:
            return pickle.load(f)

def test_model_loading():
    """Test that all model files can be loaded."""
    models_dir = Path(__file__).parent / 'models'
    
    required_files = [
        'withdrawal_predictor_xgb.joblib',
        'hotspot_clusterer.joblib', 
        'model_feature_columns.joblib',
        'label_encoder.joblib'
    ]
    
    print("Testing Model Loading")
    print("=" * 30)
    
    loaded_models = {}
    
    for filename in required_files:
        filepath = models_dir / filename
        print(f"\nTesting {filename}...")
        
        # Check if file exists
        if not filepath.exists():
            print(f"  ✗ File not found: {filepath}")
            return False
            
        # Try to load the file
        try:
            model = load_model(filepath)
            loaded_models[filename] = model
            print(f"  ✓ Loaded successfully")
            print(f"  ✓ Type: {type(model).__name__}")
        except Exception as e:
            print(f"  ✗ Failed to load: {e}")
            return False
    
    return loaded_models

def test_model_functionality(models):
    """Test that models provide expected functionality."""
    print("\n\nTesting Model Functionality")
    print("=" * 35)
    
    # Test predictor
    print("\n1. Testing XGBoost Predictor...")
    predictor = models['withdrawal_predictor_xgb.joblib']
    
    try:
        # Test with dummy data
        dummy_data = [[1, 2, 3, 4, 5] for _ in range(3)]
        predictions = predictor.predict(dummy_data)
        print(f"  ✓ predict() works: {predictions}")
        
        probabilities = predictor.predict_proba(dummy_data)
        print(f"  ✓ predict_proba() works: shape={len(probabilities)}x{len(probabilities[0])}")
        
        params = predictor.get_params()
        print(f"  ✓ get_params() works: {params}")
        
    except Exception as e:
        print(f"  ✗ Predictor test failed: {e}")
        return False
    
    # Test clusterer
    print("\n2. Testing Clusterer...")
    clusterer = models['hotspot_clusterer.joblib']
    
    try:
        # Test with dummy coordinate data
        dummy_coords = [[19.0760, 72.8777], [28.7041, 77.1025], [12.9716, 77.5946]]
        clusters = clusterer.fit_predict(dummy_coords)
        print(f"  ✓ fit_predict() works: {clusters}")
        
        clusterer.fit(dummy_coords)
        print(f"  ✓ fit() works")
        print(f"  ✓ cluster_centers_: {len(clusterer.cluster_centers_)} centers")
        
    except Exception as e:
        print(f"  ✗ Clusterer test failed: {e}")
        return False
    
    # Test feature columns
    print("\n3. Testing Feature Columns...")
    feature_columns = models['model_feature_columns.joblib']
    
    try:
        print(f"  ✓ Feature columns loaded: {len(feature_columns)} features")
        print(f"  ✓ Sample features: {feature_columns[:5]}")
        
    except Exception as e:
        print(f"  ✗ Feature columns test failed: {e}")
        return False
    
    # Test label encoder
    print("\n4. Testing Label Encoder...")
    label_encoder = models['label_encoder.joblib']
    
    try:
        # Test encoding/decoding
        test_labels = [0, 1, 2, 1, 0]
        encoded = label_encoder.transform(test_labels)
        print(f"  ✓ transform() works: {test_labels} -> {encoded}")
        
        decoded = label_encoder.inverse_transform(encoded)
        print(f"  ✓ inverse_transform() works: {encoded} -> {decoded}")
        
        print(f"  ✓ classes_: {label_encoder.classes_}")
        
    except Exception as e:
        print(f"  ✗ Label encoder test failed: {e}")
        return False
    
    return True

def test_integration():
    """Test integration between models."""
    print("\n\nTesting Model Integration")
    print("=" * 30)
    
    try:
        # Load all models
        models_dir = Path(__file__).parent / 'models'
        
        predictor = load_model(models_dir / 'withdrawal_predictor_xgb.joblib')
        clusterer = load_model(models_dir / 'hotspot_clusterer.joblib')
        feature_columns = load_model(models_dir / 'model_feature_columns.joblib')
        label_encoder = load_model(models_dir / 'label_encoder.joblib')
        
        print("\n1. Testing prediction pipeline...")
        
        # Simulate feature data
        n_samples = 5
        dummy_features = []
        for i in range(n_samples):
            # Create dummy row with all required features
            row = [0] * len(feature_columns)  # Initialize with zeros
            # Set some basic features
            if 'hour_of_day' in feature_columns:
                row[feature_columns.index('hour_of_day')] = 10 + i
            if 'day_of_week' in feature_columns:
                row[feature_columns.index('day_of_week')] = i % 7
            dummy_features.append(row)
        
        # Test prediction
        predictions = predictor.predict(dummy_features)
        print(f"  ✓ Predictions: {predictions}")
        
        # Test probability prediction
        probabilities = predictor.predict_proba(dummy_features)
        print(f"  ✓ Probabilities shape: {len(probabilities)}x{len(probabilities[0])}")
        
        # Test label encoding
        encoded_predictions = label_encoder.transform(predictions)
        decoded_predictions = label_encoder.inverse_transform(encoded_predictions)
        print(f"  ✓ Label encoding: {predictions} -> {encoded_predictions} -> {decoded_predictions}")
        
        print("\n2. Testing clustering pipeline...")
        
        # Test clustering with coordinate data
        dummy_coords = [[19.0 + i*0.1, 72.8 + i*0.1] for i in range(n_samples)]
        cluster_assignments = clusterer.fit_predict(dummy_coords)
        print(f"  ✓ Cluster assignments: {cluster_assignments}")
        
        print("\n✓ All integration tests passed!")
        return True
        
    except Exception as e:
        print(f"\n✗ Integration test failed: {e}")
        import traceback
        traceback.print_exc()
        return False

def main():
    """Run all validation tests."""
    print("Mock ML Model Validation")
    print("=" * 40)
    
    # Test 1: Model loading
    models = test_model_loading()
    if not models:
        print("\n✗ Model loading tests failed!")
        return False
    
    # Test 2: Model functionality
    if not test_model_functionality(models):
        print("\n✗ Model functionality tests failed!")
        return False
    
    # Test 3: Integration
    if not test_integration():
        print("\n✗ Integration tests failed!")
        return False
    
    print("\n" + "=" * 40)
    print("✓ ALL VALIDATION TESTS PASSED!")
    print("\nMock models are ready for development use.")
    print("They provide:")
    print("  • Compatible interfaces with real ML models")
    print("  • Predictable random outputs for testing")
    print("  • Error-free loading and operation")
    print("  • Full pipeline integration support")
    
    return True

if __name__ == '__main__':
    success = main()
    sys.exit(0 if success else 1)