#!/usr/bin/env python3
"""
Test script for model validation and loading utilities.
This script tests the model loading functionality with the current model files.
"""

import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from model_utils import ModelValidator, ModelLoader, load_and_validate_models, validate_model_compatibility
from data_utils import load_fresh_data


def test_model_validation():
    """Test the model validation functionality."""
    print("=== Testing Model Validation ===")
    
    validator = ModelValidator('models')
    results = validator.validate_all_models()
    
    print("\nValidation Results:")
    for filename, result in results.items():
        status = "✓" if result['exists'] and result['integrity_valid'] else "✗"
        print(f"  {status} {filename}: {result['description']}")
        if result['error_message']:
            print(f"    Error: {result['error_message']}")
    
    missing = validator.get_missing_files()
    if missing:
        print(f"\nMissing files: {missing}")
    else:
        print("\nAll model files are present and valid!")
    
    return validator.is_complete_model_set()


def test_model_loading():
    """Test the model loading functionality."""
    print("\n=== Testing Model Loading ===")
    
    loader = ModelLoader('models')
    models = loader.load_all_models(use_fallbacks=True)
    
    print(f"\nLoaded models: {list(models.keys())}")
    for name, model in models.items():
        status = "✓" if model is not None else "✗"
        model_type = type(model).__name__ if model is not None else "None"
        print(f"  {status} {name}: {model_type}")
    
    load_status = loader.get_load_status()
    print(f"\nLoad Status: {'Success' if load_status['success'] else 'Failed'}")
    
    return models, load_status['success']


def test_model_compatibility():
    """Test model compatibility with sample data."""
    print("\n=== Testing Model Compatibility ===")
    
    # Load sample data
    df, messages = load_fresh_data()
    if df is None:
        print("Cannot test compatibility - no data available")
        return False
    
    print(f"Loaded {len(df)} rows of sample data")
    
    # Load models
    models, success = load_and_validate_models('models', use_fallbacks=True)
    
    if not success:
        print("Cannot test compatibility - models failed to load")
        return False
    
    # Test compatibility
    compatibility = validate_model_compatibility(models, df)
    
    print("\nCompatibility Results:")
    for component, is_compatible in compatibility.items():
        status = "✓" if is_compatible else "✗"
        print(f"  {status} {component}: {'Compatible' if is_compatible else 'Incompatible'}")
    
    return all(compatibility.values())


def main():
    """Run all tests."""
    print("Model Loading and Validation Test Suite")
    print("=" * 50)
    
    # Test validation
    validation_success = test_model_validation()
    
    # Test loading
    models, loading_success = test_model_loading()
    
    # Test compatibility
    compatibility_success = test_model_compatibility()
    
    # Summary
    print("\n" + "=" * 50)
    print("TEST SUMMARY")
    print(f"Validation: {'PASS' if validation_success else 'FAIL'}")
    print(f"Loading: {'PASS' if loading_success else 'FAIL'}")
    print(f"Compatibility: {'PASS' if compatibility_success else 'FAIL'}")
    
    overall_success = validation_success and loading_success and compatibility_success
    print(f"Overall: {'PASS' if overall_success else 'FAIL'}")
    
    return overall_success


if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)