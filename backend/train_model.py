import pandas as pd
import numpy as np
from sklearn.cluster import DBSCAN
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder
import xgboost as xgb
import joblib

def train_model():
    # Step 1: Load Data
    df = pd.read_csv('cybercrime_complaints_complex.csv')
    
    # Step 2: Discover Hotspot Zones using DBSCAN
    coords = df[['withdrawal_lat', 'withdrawal_lon']].values
    dbscan = DBSCAN(eps=0.01, min_samples=50, algorithm='ball_tree', metric='haversine')
    clusters = dbscan.fit_predict(np.radians(coords))
    df['hotspot_zone_id'] = clusters
    df_clean = df[df['hotspot_zone_id'] != -1].copy()
    
    # Step 3: Feature Engineering
    df_clean['timestamp'] = pd.to_datetime(df_clean['timestamp'], format='ISO8601')
    df_clean['hour_of_day'] = df_clean['timestamp'].dt.hour
    df_clean['day_of_week'] = df_clean['timestamp'].dt.dayofweek
    df_clean = pd.get_dummies(df_clean, columns=['crime_type', 'city'], drop_first=True)
    
    # Step 4: Prepare Data for Training
    features = [
        'amount_stolen', 'complainant_lat', 'complainant_lon', 'hour_of_day', 'day_of_week'
    ]
    features.extend([col for col in df_clean.columns if 'crime_type_' in col or 'city_' in col])
    X = df_clean[features]
    y_raw = df_clean['hotspot_zone_id']

    # Encode labels to be 0, 1, 2, ... for XGBoost
    le = LabelEncoder()
    y = le.fit_transform(y_raw)

    # Split data
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)

    # Step 5: Train the XGBoost Model
    model = xgb.XGBClassifier(
        objective='multi:softprob',
        n_estimators=200,
        learning_rate=0.1,
        max_depth=5,
        eval_metric='mlogloss'
    )
    model.fit(X_train, y_train)

    # Step 6: Save the Model and Artifacts
    model.save_model('withdrawal_predictor_xgb.json')
    joblib.dump(model, 'withdrawal_predictor_xgb.joblib')
    joblib.dump(dbscan, 'hotspot_clusterer.joblib')
    joblib.dump(list(X.columns), 'model_feature_columns.joblib')
    joblib.dump(le, 'label_encoder.joblib')
    
    return {"status": "Model training complete", "accuracy": model.score(X_test, y_test)}


# --- Ensure the script actually runs ---
if __name__ == "__main__":
    result = train_model()
    print(result)
