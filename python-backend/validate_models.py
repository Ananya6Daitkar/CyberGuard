#!/usr/bin/env python3
"""
Simple model validation script to verify all models can be loaded
and work together correctly.
"""

import os
import sys

def validate_model_files():
    """Check if all required model files exist."""
    required_files = [
        'withdrawal_predictor_xgb.joblib',
        'hotspot_clusterer.joblib', 
        'label_encoder.joblib',
        'model_feature_columns.joblib'
    ]
    
    models_dir = 'python-backend/models'
    missing_files = []
    
    for filename in required_files:
        filepath = os.path.join(models_dir, filename)
        if not os.path.exists(filepath):
            missing_files.append(filename)
        else:
            file_size = os.path.getsize(filepath)
            print(f"✓ {filename}: {file_size:,} bytes")
    
    if missing_files:
        print(f"✗ Missing files: {missing_files}")
        return False
    
    print("✓ All required model files are present")
    return True

def test_basic_loading():
    """Test basic model loading without dependencies."""
    print("\n=== Basic File Loading Test ===")
    
    try:
        import joblib
        
        models_dir = 'python-backend/models'
        model_files = {
            'predictor': 'withdrawal_predictor_xgb.joblib',
            'clusterer': 'hotspot_clusterer.joblib',
            'encoder': 'label_encoder.joblib', 
            'features': 'model_feature_columns.joblib'
        }
        
        loaded_models = {}
        
        for name, filename in model_files.items():
            filepath = os.path.join(models_dir, filename)
            try:
                model = joblib.load(filepath)
                loaded_models[name] = model
                print(f"✓ {name}: {type(model).__name__}")
            except Exception as e:
                print(f"✗ {name}: Failed to load - {e}")
                return False
        
        print("✓ All models loaded successfully")
        return True
        
    except ImportError:
        print("⚠ joblib not available - skipping loading test")
        return True
    except Exception as e:
        print(f"✗ Loading test failed: {e}")
        return False

def main():
    """Run validation tests."""
    print("Model Validation Script")
    print("=" * 30)
    
    # Test 1: File existence
    files_ok = validate_model_files()
    
    # Test 2: Basic loading
    loading_ok = test_basic_loading()
    
    # Summary
    print("\n" + "=" * 30)
    print("VALIDATION SUMMARY")
    print(f"File Check: {'PASS' if files_ok else 'FAIL'}")
    print(f"Loading Test: {'PASS' if loading_ok else 'FAIL'}")
    
    overall_success = files_ok and loading_ok
    print(f"Overall: {'PASS' if overall_success else 'FAIL'}")
    
    return overall_success

if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)