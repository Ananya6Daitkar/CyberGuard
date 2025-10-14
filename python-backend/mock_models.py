"""
Mock ML model classes for development testing.
These classes provide the same interface as real ML models but with simple implementations.
"""

import random

# Try to import numpy, fall back to basic Python if not available
try:
    import numpy as np
    HAS_NUMPY = True
except ImportError:
    HAS_NUMPY = False

class MockXGBoostPredictor:
    """Mock XGBoost predictor that mimics the real model interface."""
    
    def __init__(self):
        self.n_classes = 5  # Assume 5 different zones
        self.feature_names = None
        
    def predict(self, X):
        """Generate random predictions for zones 0-4."""
        if hasattr(X, 'shape'):
            n_samples = X.shape[0]
        else:
            n_samples = len(X)
        
        if HAS_NUMPY:
            return np.random.randint(0, self.n_classes, size=n_samples)
        else:
            return [random.randint(0, self.n_classes-1) for _ in range(n_samples)]
    
    def predict_proba(self, X):
        """Generate random probability distributions."""
        if hasattr(X, 'shape'):
            n_samples = X.shape[0]
        else:
            n_samples = len(X)
        
        if HAS_NUMPY:
            # Generate random probabilities that sum to 1
            proba = np.random.dirichlet(np.ones(self.n_classes), size=n_samples)
            return proba
        else:
            # Generate random probabilities using basic Python
            result = []
            for _ in range(n_samples):
                # Generate random numbers and normalize to sum to 1
                raw_probs = [random.random() for _ in range(self.n_classes)]
                total = sum(raw_probs)
                normalized = [p / total for p in raw_probs]
                result.append(normalized)
            return result
    
    def get_params(self):
        """Return model parameters."""
        return {'n_classes': self.n_classes}

class MockClusterer:
    """Mock clustering model that mimics scikit-learn interface."""
    
    def __init__(self):
        self.n_clusters = 10
        self.cluster_centers_ = None
        
    def fit_predict(self, X):
        """Generate random cluster assignments."""
        if hasattr(X, 'shape'):
            n_samples = X.shape[0]
        else:
            n_samples = len(X)
        
        if HAS_NUMPY:
            # Generate cluster assignments (including -1 for noise)
            clusters = np.random.randint(-1, self.n_clusters, size=n_samples)
            return clusters
        else:
            # Generate cluster assignments using basic Python
            return [random.randint(-1, self.n_clusters-1) for _ in range(n_samples)]
    
    def fit(self, X):
        """Fit the clustering model (mock implementation)."""
        if hasattr(X, 'shape'):
            n_samples = X.shape[0]
        else:
            n_samples = len(X)
        
        if HAS_NUMPY:
            # Generate random cluster centers
            self.cluster_centers_ = np.random.rand(self.n_clusters, 2)
        else:
            # Generate random cluster centers using basic Python
            self.cluster_centers_ = [[random.random(), random.random()] for _ in range(self.n_clusters)]
        return self
    
    def predict(self, X):
        """Predict cluster assignments."""
        return self.fit_predict(X)

class MockLabelEncoder:
    """Mock label encoder that mimics scikit-learn interface."""
    
    def __init__(self):
        # Assume we have 5 zones (0-4)
        if HAS_NUMPY:
            self.classes_ = np.array([0, 1, 2, 3, 4])
        else:
            self.classes_ = [0, 1, 2, 3, 4]
        self.n_classes = len(self.classes_)
    
    def fit(self, y):
        """Fit the encoder (mock implementation)."""
        if HAS_NUMPY:
            unique_labels = np.unique(y)
            self.classes_ = unique_labels
        else:
            unique_labels = list(set(y))
            self.classes_ = sorted(unique_labels)
        self.n_classes = len(self.classes_)
        return self
    
    def transform(self, y):
        """Transform labels to encoded values."""
        # Simple mapping: return the input if it's in classes, else 0
        result = []
        for label in y:
            if label in self.classes_:
                if HAS_NUMPY:
                    result.append(np.where(self.classes_ == label)[0][0])
                else:
                    result.append(self.classes_.index(label))
            else:
                result.append(0)  # Default to first class
        
        if HAS_NUMPY:
            return np.array(result)
        else:
            return result
    
    def inverse_transform(self, y):
        """Transform encoded values back to original labels."""
        result = []
        for encoded in y:
            if 0 <= encoded < len(self.classes_):
                result.append(self.classes_[encoded])
            else:
                result.append(self.classes_[0])  # Default to first class
        
        if HAS_NUMPY:
            return np.array(result)
        else:
            return result
    
    def fit_transform(self, y):
        """Fit and transform in one step."""
        return self.fit(y).transform(y)

def create_mock_feature_columns():
    """Create mock feature column definitions."""
    # Common features that might be used in cybercrime prediction
    base_features = [
        'hour_of_day', 'day_of_week', 'amount_stolen',
        'complainant_lat', 'complainant_lon', 'withdrawal_lat', 'withdrawal_lon'
    ]
    
    # Add dummy encoded categorical features
    crime_types = ['phishing', 'upi_fraud', 'credit_card', 'investment_scam', 'other']
    cities = ['mumbai', 'delhi', 'bangalore', 'hyderabad', 'chennai', 'pune', 'kolkata']
    
    categorical_features = []
    for crime_type in crime_types:
        categorical_features.append(f'crime_type_{crime_type}')
    
    for city in cities:
        categorical_features.append(f'city_{city}')
    
    all_features = base_features + categorical_features
    return all_features