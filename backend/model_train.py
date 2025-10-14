import pandas as pd
import numpy as np
from sklearn.cluster import DBSCAN
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder
import joblib

# Safe import
try:
    import xgboost as xgb
except ImportError:
    print("❌ xgboost not installed. Install with 'pip install xgboost'")
    exit(1)

def train_model():
    print("🚀 Starting Model Training...")

    # Step 1: Load Data
    try:
        df = pd.read_csv('cybercrime_complaints_complex.csv')
        print(f"✅ Loaded {len(df)} rows")
    except FileNotFoundError:
        print("❌ ERROR: 'cybercrime_complaints_complex.csv' not found.")
        return {"status": "failed", "reason": "CSV file missing"}

    df = df.dropna(subset=['withdrawal_lat', 'withdrawal_lon'])
    df[['withdrawal_lat', 'withdrawal_lon']] = df[['withdrawal_lat', 'withdrawal_lon']].astype(float)

    # Step 2: DBSCAN clustering
    coords = df[['withdrawal_lat', 'withdrawal_lon']].values
    dbscan = DBSCAN(eps=0.05, min_samples=10, algorithm='ball_tree', metric='haversine')
    clusters = dbscan.fit_predict(np.radians(coords))
    df['hotspot_zone_id'] = clusters
    df_clean = df[df['hotspot_zone_id'] != -1].copy()

    if df_clean.empty:
        print("⚠️ DBSCAN found no clusters. Using all data instead.")
        df_clean = df.copy()
        df_clean['hotspot_zone_id'] = 0

    print(f"✅ Using {len(df_clean)} rows for training")
    print(f"✅ Number of hotspot zones: {df_clean['hotspot_zone_id'].nunique()}")

    # Feature Engineering
    df_clean['timestamp'] = pd.to_datetime(df_clean['timestamp'], errors='coerce')
    df_clean['hour_of_day'] = df_clean['timestamp'].dt.hour.fillna(0)
    df_clean['day_of_week'] = df_clean['timestamp'].dt.dayofweek.fillna(0)
    df_clean = pd.get_dummies(df_clean, columns=['crime_type', 'city'], drop_first=True)

    features = ['amount_stolen', 'complainant_lat', 'complainant_lon', 'hour_of_day', 'day_of_week']
    features.extend([col for col in df_clean.columns if 'crime_type_' in col or 'city_' in col])
    X = df_clean[features]
    y_raw = df_clean['hotspot_zone_id']

    le = LabelEncoder()
    y = le.fit_transform(y_raw)

    if len(np.unique(y)) > 1:
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=0.2, random_state=42, stratify=y
        )
    else:
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=0.2, random_state=42
        )

    # Train XGBoost model
    model = xgb.XGBClassifier(
        objective='multi:softprob',
        n_estimators=200,
        learning_rate=0.1,
        max_depth=5,
        eval_metric='mlogloss'
    )
    model.fit(X_train, y_train)

    # Save artifacts
    model.save_model('withdrawal_predictor_xgb.json')
    joblib.dump(model, 'withdrawal_predictor_xgb.joblib')
    joblib.dump(dbscan, 'hotspot_clusterer.joblib')
    joblib.dump(list(X.columns), 'model_feature_columns.joblib')
    joblib.dump(le, 'label_encoder.joblib')

    accuracy = model.score(X_test, y_test)
    print(f"✅ Model training complete with accuracy: {accuracy:.2f}")

    return {"status": "Model training complete", "accuracy": accuracy}

if __name__ == "__main__":
    result = train_model()
    print(result)

