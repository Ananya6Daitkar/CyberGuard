#!/usr/bin/env python3
"""
Quick test to verify the Python backend setup is working.
"""

import os
import sys
import joblib

def test_models():
    """Test that all models can be loaded."""
    print("Testing model loading...")
    
    models_dir = 'models'
    required_files = [
        'withdrawal_predictor_xgb.joblib',
        'hotspot_clusterer.joblib', 
        'label_encoder.joblib',
        'model_feature_columns.joblib'
    ]
    
    for filename in required_files:
        filepath = os.path.join(models_dir, filename)
        try:
            model = joblib.load(filepath)
            print(f"✓ {filename}: Loaded successfully")
        except Exception as e:
            print(f"✗ {filename}: Failed to load - {e}")
            return False
    
    return True

def test_data_files():
    """Test that data files exist and can be read."""
    print("\nTesting data files...")
    
    data_files = [
        '../data/cybercrime_complaints.csv',
        '../data/cybercrime_complaints_complex.csv'
    ]
    
    for filepath in data_files:
        try:
            if os.path.exists(filepath):
                size = os.path.getsize(filepath)
                print(f"✓ {os.path.basename(filepath)}: {size:,} bytes")
            else:
                print(f"✗ {os.path.basename(filepath)}: File not found")
                return False
        except Exception as e:
            print(f"✗ {os.path.basename(filepath)}: Error - {e}")
            return False
    
    return True

def test_imports():
    """Test that all required packages can be imported."""
    print("\nTesting package imports...")
    
    packages = [
        'flask',
        'flask_cors', 
        'pandas',
        'numpy',
        'sklearn',
        'xgboost',
        'joblib',
        'requests'
    ]
    
    for package in packages:
        try:
            __import__(package)
            print(f"✓ {package}: Available")
        except ImportError as e:
            print(f"✗ {package}: Not available - {e}")
            return False
    
    return True

if __name__ == '__main__':
    print("Python Backend Setup Test")
    print("=" * 30)
    
    all_tests_passed = True
    
    # Test imports
    if not test_imports():
        all_tests_passed = False
    
    # Test models
    if not test_models():
        all_tests_passed = False
    
    # Test data files
    if not test_data_files():
        all_tests_passed = False
    
    print("\n" + "=" * 30)
    if all_tests_passed:
        print("✓ All tests passed! Backend is ready to run.")
        sys.exit(0)
    else:
        print("✗ Some tests failed. Please check the setup.")
        sys.exit(1)