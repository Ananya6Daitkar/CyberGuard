# Mock ML Model Artifacts

This directory contains mock machine learning model artifacts for development and testing purposes. These models provide the same interface as real ML models but with simplified implementations that don't require trained data.

## Overview

The mock models were created to enable development and testing of the Python backend without requiring actual trained ML models. They provide:

- **Compatible interfaces** with real scikit-learn and XGBoost models
- **Predictable random outputs** for consistent testing
- **Error-free loading and operation** without dependencies
- **Full pipeline integration support** for end-to-end testing

## Model Files

### 1. `withdrawal_predictor_xgb.joblib`
**Type:** MockXGBoostPredictor  
**Purpose:** Main prediction model for cybercrime withdrawal zone prediction  
**Interface:**
- `predict(X)` - Returns random zone predictions (0-4)
- `predict_proba(X)` - Returns random probability distributions
- `get_params()` - Returns model parameters

### 2. `hotspot_clusterer.joblib`
**Type:** MockClusterer  
**Purpose:** Clustering model for identifying cybercrime hotspots  
**Interface:**
- `fit_predict(X)` - Returns random cluster assignments (-1 to 9)
- `fit(X)` - Fits the model and generates cluster centers
- `predict(X)` - Predicts cluster assignments
- `cluster_centers_` - Array of cluster center coordinates

### 3. `label_encoder.joblib`
**Type:** MockLabelEncoder  
**Purpose:** Encodes and decodes zone labels for ML pipeline  
**Interface:**
- `transform(y)` - Encodes labels to numeric values
- `inverse_transform(y)` - Decodes numeric values back to labels
- `fit(y)` - Fits encoder to label data
- `classes_` - Array of unique class labels [0, 1, 2, 3, 4]

### 4. `model_feature_columns.joblib`
**Type:** List  
**Purpose:** Defines the expected feature columns for the ML pipeline  
**Contents:** 19 feature columns including:
- Basic features: `hour_of_day`, `day_of_week`, `amount_stolen`, coordinates
- Categorical features: One-hot encoded crime types and cities

## Usage

### Loading Models

```python
import pickle
from mock_models import MockXGBoostPredictor, MockClusterer, MockLabelEncoder

# Load models (requires mock_models.py in path)
with open('models/withdrawal_predictor_xgb.joblib', 'rb') as f:
    predictor = pickle.load(f)

with open('models/hotspot_clusterer.joblib', 'rb') as f:
    clusterer = pickle.load(f)

with open('models/label_encoder.joblib', 'rb') as f:
    encoder = pickle.load(f)

with open('models/model_feature_columns.joblib', 'rb') as f:
    feature_columns = pickle.load(f)
```

### Example Usage

```python
# Prediction example
dummy_features = [[1, 2, 3, 4, 5] for _ in range(3)]
predictions = predictor.predict(dummy_features)
probabilities = predictor.predict_proba(dummy_features)

# Clustering example
coordinates = [[19.0760, 72.8777], [28.7041, 77.1025]]
clusters = clusterer.fit_predict(coordinates)

# Label encoding example
zone_labels = [0, 1, 2, 1, 0]
encoded = encoder.transform(zone_labels)
decoded = encoder.inverse_transform(encoded)
```

## Creating New Mock Models

To recreate or update the mock models:

```bash
cd python-backend
python3 create_mock_models.py
```

## Validation

To validate that all models work correctly:

```bash
cd python-backend
python3 validate_mock_models.py
```

## Integration with Flask Backend

The mock models are designed to work seamlessly with the Flask backend (`app.py`). The backend will:

1. Load all model files during startup
2. Use them for hotspot prediction and alert generation
3. Provide graceful fallback if models fail to load
4. Generate realistic but random outputs for development

## Limitations

These are **mock models** for development only:

- **Random outputs:** Predictions are random, not based on real data
- **No training:** Models don't learn from data or improve over time
- **Simplified logic:** Complex ML algorithms are replaced with basic randomization
- **Development only:** Not suitable for production use

## Transitioning to Real Models

When real trained models become available:

1. Replace the `.joblib` files with actual trained models
2. Ensure the real models have compatible interfaces
3. Update feature columns if the real model uses different features
4. Test the integration with `validate_models.py`

## File Sizes

Current mock model file sizes:
- `withdrawal_predictor_xgb.joblib`: ~90 bytes
- `hotspot_clusterer.joblib`: ~87 bytes  
- `model_feature_columns.joblib`: ~351 bytes
- `label_encoder.joblib`: ~94 bytes

Real trained models will typically be much larger (MB to GB range).

## Dependencies

The mock models work with minimal dependencies:
- **Python 3.6+** (built-in pickle module)
- **Optional:** joblib (falls back to pickle if not available)
- **Optional:** numpy (uses basic Python lists if not available)

No ML libraries (scikit-learn, xgboost) are required for the mock models to function.