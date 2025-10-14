# ==============================================================================
# STEP 3: BUILD AND TRAIN THE PREDICTIVE MODEL (XGBOOST VERSION)
# ==============================================================================

import pandas as pd
import numpy as np
from sklearn.cluster import DBSCAN
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix
from sklearn.preprocessing import LabelEncoder
import xgboost as xgb
import joblib
import seaborn as sns
import matplotlib.pyplot as plt

print("Libraries imported successfully.")

# --- 1. Load the Data ---
df = pd.read_csv('cybercrime_complaints_complex.csv') 
print(f"Dataset loaded. Shape: {df.shape}")

# --- 2. Discover Hotspot Zones using Clustering ---
print("\n--- Discovering Hotspot Zones using DBSCAN Clustering ---")
coords = df[['withdrawal_lat', 'withdrawal_lon']].values
dbscan = DBSCAN(eps=0.01, min_samples=50, algorithm='ball_tree', metric='haversine')
clusters = dbscan.fit_predict(np.radians(coords))
df['hotspot_zone_id'] = clusters
num_clusters = len(set(clusters)) - (1 if -1 in clusters else 0)
print(f"DBSCAN discovered {num_clusters} distinct hotspot zones.")
df_clean = df[df['hotspot_zone_id'] != -1].copy()
print(f"Proceeding with {len(df_clean)} records for training.")

# --- 3. Feature Engineering ---
print("\n--- Performing Feature Engineering ---")
df_clean['timestamp'] = pd.to_datetime(df_clean['timestamp'], format='ISO8601')
df_clean['hour_of_day'] = df_clean['timestamp'].dt.hour
df_clean['day_of_week'] = df_clean['timestamp'].dt.dayofweek
df_clean = pd.get_dummies(df_clean, columns=['crime_type', 'city'], drop_first=True)

# --- 4. Prepare Data for Training ---
features = [
    'amount_stolen', 'complainant_lat', 'complainant_lon', 'hour_of_day', 'day_of_week'
]
features.extend([col for col in df_clean.columns if 'crime_type_' in col or 'city_' in col])
X = df_clean[features]
y_raw = df_clean['hotspot_zone_id']

# Encode labels to be 0, 1, 2, ... for XGBoost
le = LabelEncoder()
y = le.fit_transform(y_raw)
print(f"Encoded {len(le.classes_)} labels into a 0-indexed sequence for XGBoost.")

# Split data
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)
print(f"\nData split into training ({len(X_train)} records) and testing ({len(X_test)} records) sets.")

# --- 5. Train the XGBoost Model ---
print("\n--- Training the XGBoost Classifier ---")
model = xgb.XGBClassifier(
    objective='multi:softprob',
    n_estimators=200,
    learning_rate=0.1,
    max_depth=5,
    eval_metric='mlogloss'  # ✅ Removed deprecated use_label_encoder parameter
)
model.fit(X_train, y_train)
print("Model training complete.")

# --- 6. Evaluate the Model ---
print("\n--- Evaluating Model Performance ---")
y_pred = model.predict(X_test)
accuracy = accuracy_score(y_test, y_pred)
print(f"Model Accuracy on Test Data: {accuracy:.4f}")

# Confusion Matrix
cm = confusion_matrix(y_test, y_pred)
plt.figure(figsize=(10, 8))
sns.heatmap(cm, annot=True, fmt='d', cmap='Blues')
plt.title('Confusion Matrix - Hotspot Zone Predictions')
plt.ylabel('True Zone')
plt.xlabel('Predicted Zone')
plt.tight_layout()
plt.savefig('confusion_matrix.png')
plt.show()

# Classification Report
print("\nClassification Report:")
y_test_decoded = le.inverse_transform(y_test)
y_pred_decoded = le.inverse_transform(y_pred)
print(classification_report(y_test_decoded, y_pred_decoded))

# --- 7. Save the Model and Artifacts ---
model.save_model('withdrawal_predictor_xgb.json')
joblib.dump(model, 'withdrawal_predictor_xgb.joblib')
joblib.dump(dbscan, 'hotspot_clusterer.joblib')
joblib.dump(list(X.columns), 'model_feature_columns.joblib')
joblib.dump(le, 'label_encoder.joblib')

print(f"\n--- Model Artifacts Saved ---")
print(f"Predictive Model saved to: 'withdrawal_predictor_xgb.joblib'")
print(f"Hotspot Clusterer saved to: 'hotspot_clusterer.joblib'")
print(f"Model feature columns saved to: 'model_feature_columns.joblib'")
print(f"Label Encoder saved to: 'label_encoder.joblib'")