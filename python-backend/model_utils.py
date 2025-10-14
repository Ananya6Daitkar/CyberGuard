"""
Model validation and loading utilities for the ML backend.
Provides robust model loading with error handling and validation.
"""

import os
import joblib
import numpy as np
import pandas as pd
from typing import Dict, Any, Tuple, Optional, List


class ModelLoadingError(Exception):
    """Custom exception for model loading failures."""
    pass


class ModelValidator:
    """Validates ML model files and their compatibility."""
    
    REQUIRED_MODEL_FILES = {
        'withdrawal_predictor_xgb.joblib': 'Main XGBoost prediction model',
        'hotspot_clusterer.joblib': 'Hotspot clustering model',
        'model_feature_columns.joblib': 'Feature column definitions',
        'label_encoder.joblib': 'Label encoder for predictions'
    }
    
    def __init__(self, models_dir: str = 'models'):
        """Initialize validator with models directory path."""
        self.models_dir = models_dir
        self.validation_results = {}
    
    def validate_file_exists(self, filename: str) -> bool:
        """Check if a model file exists and is readable."""
        filepath = os.path.join(self.models_dir, filename)
        try:
            return os.path.isfile(filepath) and os.access(filepath, os.R_OK)
        except Exception:
            return False
    
    def validate_file_integrity(self, filename: str) -> Tuple[bool, str]:
        """Validate that a joblib file can be loaded without errors."""
        filepath = os.path.join(self.models_dir, filename)
        try:
            # Try to load the file to check integrity
            model_obj = joblib.load(filepath)
            
            # Basic validation based on file type
            if filename == 'model_feature_columns.joblib':
                if not isinstance(model_obj, (list, np.ndarray)):
                    return False, "Feature columns should be a list or array"
            elif filename == 'label_encoder.joblib':
                if not hasattr(model_obj, 'classes_'):
                    return False, "Label encoder missing classes_ attribute"
            elif 'clusterer' in filename:
                if not hasattr(model_obj, 'fit_predict'):
                    return False, "Clusterer missing fit_predict method"
            elif 'predictor' in filename:
                if not hasattr(model_obj, 'predict'):
                    return False, "Predictor missing predict method"
            
            return True, "File integrity validated"
            
        except Exception as e:
            return False, f"Failed to load file: {str(e)}"
    
    def validate_all_models(self) -> Dict[str, Dict[str, Any]]:
        """Validate all required model files."""
        results = {}
        
        for filename, description in self.REQUIRED_MODEL_FILES.items():
            file_results = {
                'description': description,
                'exists': False,
                'integrity_valid': False,
                'error_message': None
            }
            
            # Check if file exists
            if self.validate_file_exists(filename):
                file_results['exists'] = True
                
                # Check file integrity
                is_valid, message = self.validate_file_integrity(filename)
                file_results['integrity_valid'] = is_valid
                if not is_valid:
                    file_results['error_message'] = message
            else:
                file_results['error_message'] = "File not found or not readable"
            
            results[filename] = file_results
        
        self.validation_results = results
        return results
    
    def get_missing_files(self) -> List[str]:
        """Get list of missing or invalid model files."""
        if not self.validation_results:
            self.validate_all_models()
        
        missing = []
        for filename, results in self.validation_results.items():
            if not results['exists'] or not results['integrity_valid']:
                missing.append(filename)
        
        return missing
    
    def is_complete_model_set(self) -> bool:
        """Check if all required models are present and valid."""
        return len(self.get_missing_files()) == 0


class ModelLoader:
    """Loads and manages ML model artifacts with error handling."""
    
    def __init__(self, models_dir: str = 'models'):
        """Initialize loader with models directory path."""
        self.models_dir = models_dir
        self.validator = ModelValidator(models_dir)
        self.models = {}
        self.load_status = {
            'success': False,
            'errors': [],
            'warnings': [],
            'loaded_models': []
        }
    
    def load_model_file(self, filename: str, fallback_value: Any = None) -> Any:
        """Load a single model file with error handling."""
        filepath = os.path.join(self.models_dir, filename)
        
        try:
            if not self.validator.validate_file_exists(filename):
                raise ModelLoadingError(f"Model file not found: {filename}")
            
            is_valid, error_msg = self.validator.validate_file_integrity(filename)
            if not is_valid:
                raise ModelLoadingError(f"Model file corrupted: {filename} - {error_msg}")
            
            model_obj = joblib.load(filepath)
            self.load_status['loaded_models'].append(filename)
            return model_obj
            
        except Exception as e:
            error_msg = f"Failed to load {filename}: {str(e)}"
            self.load_status['errors'].append(error_msg)
            
            if fallback_value is not None:
                self.load_status['warnings'].append(f"Using fallback for {filename}")
                return fallback_value
            
            return None
    
    def load_all_models(self, use_fallbacks: bool = True) -> Dict[str, Any]:
        """Load all required model files."""
        print("--- Loading ML Model Artifacts ---")
        
        # Reset load status
        self.load_status = {
            'success': False,
            'errors': [],
            'warnings': [],
            'loaded_models': []
        }
        
        # Validate models first
        validation_results = self.validator.validate_all_models()
        missing_files = self.validator.get_missing_files()
        
        if missing_files:
            print(f"WARNING: Missing or invalid model files: {missing_files}")
        
        # Load each model with appropriate fallbacks
        models = {}
        
        # Load main prediction model
        models['predictor'] = self.load_model_file(
            'withdrawal_predictor_xgb.joblib',
            fallback_value=None if not use_fallbacks else self._create_mock_predictor()
        )
        
        # Load clustering model
        models['clusterer'] = self.load_model_file(
            'hotspot_clusterer.joblib',
            fallback_value=None if not use_fallbacks else self._create_mock_clusterer()
        )
        
        # Load feature columns
        models['feature_columns'] = self.load_model_file(
            'model_feature_columns.joblib',
            fallback_value=None if not use_fallbacks else []
        )
        
        # Load label encoder
        models['label_encoder'] = self.load_model_file(
            'label_encoder.joblib',
            fallback_value=None if not use_fallbacks else self._create_mock_encoder()
        )
        
        # Determine overall success
        required_models = ['predictor', 'clusterer', 'feature_columns', 'label_encoder']
        loaded_count = sum(1 for model in required_models if models.get(model) is not None)
        
        self.load_status['success'] = loaded_count == len(required_models)
        self.models = models
        
        # Print load summary
        self._print_load_summary()
        
        return models
    
    def _create_mock_predictor(self):
        """Create a mock predictor for fallback."""
        class MockPredictor:
            def predict(self, X):
                return np.random.randint(0, 5, size=len(X))
            
            def predict_proba(self, X):
                n_samples = len(X)
                n_classes = 5
                proba = np.random.dirichlet(np.ones(n_classes), size=n_samples)
                return proba
        
        return MockPredictor()
    
    def _create_mock_clusterer(self):
        """Create a mock clusterer for fallback."""
        class MockClusterer:
            def fit_predict(self, X):
                return np.random.randint(0, 10, size=len(X))
        
        return MockClusterer()
    
    def _create_mock_encoder(self):
        """Create a mock label encoder for fallback."""
        class MockEncoder:
            def __init__(self):
                self.classes_ = np.array([0, 1, 2, 3, 4])
            
            def transform(self, y):
                return np.array([0] * len(y))
            
            def inverse_transform(self, y):
                return np.array([0] * len(y))
        
        return MockEncoder()
    
    def _print_load_summary(self):
        """Print a summary of the model loading process."""
        print(f"Model loading completed. Success: {self.load_status['success']}")
        print(f"Loaded models: {len(self.load_status['loaded_models'])}")
        
        if self.load_status['loaded_models']:
            print("Successfully loaded:")
            for model in self.load_status['loaded_models']:
                print(f"  ✓ {model}")
        
        if self.load_status['errors']:
            print("Errors encountered:")
            for error in self.load_status['errors']:
                print(f"  ✗ {error}")
        
        if self.load_status['warnings']:
            print("Warnings:")
            for warning in self.load_status['warnings']:
                print(f"  ⚠ {warning}")
    
    def get_load_status(self) -> Dict[str, Any]:
        """Get the current load status."""
        return self.load_status.copy()
    
    def is_model_loaded(self, model_name: str) -> bool:
        """Check if a specific model is loaded and functional."""
        return self.models.get(model_name) is not None


def validate_model_compatibility(models: Dict[str, Any], sample_data: Optional[pd.DataFrame] = None) -> Dict[str, bool]:
    """Test model compatibility with sample data."""
    compatibility_results = {}
    
    try:
        # Test feature columns compatibility
        if models.get('feature_columns') is not None and sample_data is not None:
            feature_cols = models['feature_columns']
            data_cols = sample_data.columns.tolist()
            missing_features = set(feature_cols) - set(data_cols)
            compatibility_results['feature_columns'] = len(missing_features) == 0
        else:
            compatibility_results['feature_columns'] = models.get('feature_columns') is not None
        
        # Test predictor compatibility
        if models.get('predictor') is not None:
            try:
                # Test with dummy data
                dummy_data = np.random.rand(1, 10)
                models['predictor'].predict(dummy_data)
                compatibility_results['predictor'] = True
            except Exception:
                compatibility_results['predictor'] = False
        else:
            compatibility_results['predictor'] = False
        
        # Test clusterer compatibility
        if models.get('clusterer') is not None:
            try:
                # Test with dummy coordinate data
                dummy_coords = np.random.rand(5, 2)
                models['clusterer'].fit_predict(dummy_coords)
                compatibility_results['clusterer'] = True
            except Exception:
                compatibility_results['clusterer'] = False
        else:
            compatibility_results['clusterer'] = False
        
        # Test label encoder compatibility
        if models.get('label_encoder') is not None:
            try:
                # Test basic encoder functionality
                if hasattr(models['label_encoder'], 'classes_'):
                    compatibility_results['label_encoder'] = True
                else:
                    compatibility_results['label_encoder'] = False
            except Exception:
                compatibility_results['label_encoder'] = False
        else:
            compatibility_results['label_encoder'] = False
    
    except Exception as e:
        print(f"Error during compatibility testing: {e}")
        compatibility_results = {key: False for key in ['feature_columns', 'predictor', 'clusterer', 'label_encoder']}
    
    return compatibility_results


# Convenience function for easy integration
def load_and_validate_models(models_dir: str = 'models', use_fallbacks: bool = True) -> Tuple[Dict[str, Any], bool]:
    """
    Load and validate all models in one call.
    
    Returns:
        Tuple of (models_dict, success_flag)
    """
    loader = ModelLoader(models_dir)
    models = loader.load_all_models(use_fallbacks=use_fallbacks)
    success = loader.get_load_status()['success']
    
    return models, success