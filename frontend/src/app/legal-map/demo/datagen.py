# ==============================================================================
# STEP 2 (v2): GENERATE REALISTIC & COMPLEX SYNTHETIC DATA
# This script introduces noise and complex patterns to challenge the model.
# ==============================================================================

import pandas as pd
import numpy as np
import random
from datetime import datetime, timedelta

print("Libraries imported successfully.")

# --- Configuration ---
NUM_RECORDS = 20000
START_DATE = datetime(2024, 1, 1)
END_DATE = datetime(2024, 10, 1)

# NEW: Probabilities for complex patterns
SOPHISTICATION_CHANCE = 0.08  # 8% chance of an inter-city withdrawal
NOISE_CHANCE = 0.15           # 15% chance of a completely random, non-hotspot withdrawal

# --- Define Realistic Locations (Centers of Major Cities) ---
CITY_CENTERS = {
    'Delhi': {'lat': 28.6139, 'lon': 77.2090, 'nearby': ['Mumbai']},
    'Mumbai': {'lat': 19.0760, 'lon': 72.8777, 'nearby': ['Delhi', 'Hyderabad']},
    'Bangalore': {'lat': 12.9716, 'lon': 77.5946, 'nearby': ['Hyderabad']},
    'Hyderabad': {'lat': 17.3850, 'lon': 78.4867, 'nearby': ['Mumbai', 'Bangalore']},
    'Kolkata': {'lat': 22.5726, 'lon': 88.3639, 'nearby': []}
}

# --- Define MORE COMPLEX Withdrawal Hotspots ---
# NEW: Added 'popularity' and 'crime_affinity' to create nuanced patterns.
WITHDRAWAL_HOTSPOTS = {
    'Delhi': [
        {'name': 'Connaught Place', 'lat': 28.6330, 'lon': 77.2195, 'popularity': 0.7, 'crime_affinity': {'UPI Fraud': 1.5}},
        {'name': 'Nehru Place', 'lat': 28.5492, 'lon': 77.2511, 'popularity': 0.3, 'crime_affinity': {'Card Skimming': 2.0}}
    ],
    'Mumbai': [
        {'name': 'Bandra Kurla Complex', 'lat': 19.0689, 'lon': 72.8698, 'popularity': 0.8, 'crime_affinity': {'UPI Fraud': 1.8, 'Loan App Fraud': 1.2}},
        {'name': 'Fort', 'lat': 18.9333, 'lon': 72.8347, 'popularity': 0.2, 'crime_affinity': {'Card Skimming': 1.5}}
    ],
    'Bangalore': [
        {'name': 'Koramangala', 'lat': 12.9352, 'lon': 77.6245, 'popularity': 0.6, 'crime_affinity': {'UPI Fraud': 1.3}},
        {'name': 'Indiranagar', 'lat': 12.9784, 'lon': 77.6408, 'popularity': 0.4, 'crime_affinity': {}}
    ],
    'Hyderabad': [
        {'name': 'HITECH City', 'lat': 17.4435, 'lon': 78.3772, 'popularity': 0.9, 'crime_affinity': {'UPI Fraud': 1.6, 'Card Skimming': 1.4}},
        {'name': 'Banjara Hills', 'lat': 17.4156, 'lon': 78.4350, 'popularity': 0.1, 'crime_affinity': {}}
    ],
    'Kolkata': [
        {'name': 'Salt Lake Sector V', 'lat': 22.5746, 'lon': 88.4340, 'popularity': 0.5, 'crime_affinity': {'Card Skimming': 1.2}},
        {'name': 'Park Street', 'lat': 22.5528, 'lon': 88.3568, 'popularity': 0.5, 'crime_affinity': {}}
    ]
}

print("Complex configuration and locations defined.")

# --- Generate Data ---
data = []
date_range = (END_DATE - START_DATE).days

for i in range(NUM_RECORDS):
    # Standard setup: choose city, timestamp, complainant location, etc.
    city_name = random.choice(list(CITY_CENTERS.keys()))
    city_info = CITY_CENTERS[city_name]
    timestamp = START_DATE + timedelta(days=random.randint(0, date_range), seconds=random.randint(0, 86400))
    complainant_lat = city_info['lat'] + np.random.normal(0, 0.05)
    complainant_lon = city_info['lon'] + np.random.normal(0, 0.05)
    crime_type = np.random.choice(['UPI Fraud', 'Phishing', 'Card Skimming', 'Loan App Fraud'], p=[0.4, 0.3, 0.2, 0.1])
    amount_stolen = round(np.random.uniform(500, 50000))
    
    # --- THE NEW, COMPLEX LOGIC FOR WITHDRAWAL LOCATIONS ---
    chosen_hotspot = None
    
    # 1. Is it a sophisticated, inter-city crime?
    if city_info['nearby'] and random.random() < SOPHISTICATION_CHANCE:
        target_city = random.choice(city_info['nearby'])
        chosen_hotspot = random.choice(WITHDRAWAL_HOTSPOTS[target_city])
    
    # 2. Is it just random noise?
    elif random.random() < NOISE_CHANCE:
        chosen_hotspot = None # Will be handled later
        
    # 3. If not, choose a hotspot based on weighted probability
    else:
        # Calculate weights for each hotspot in the origin city
        hotspots_in_city = WITHDRAWAL_HOTSPOTS[city_name]
        weights = []
        for spot in hotspots_in_city:
            weight = spot['popularity']
            # Apply affinity multiplier if the crime type matches
            if crime_type in spot['crime_affinity']:
                weight *= spot['crime_affinity'][crime_type]
            weights.append(weight)
        
        # Normalize weights to create a probability distribution
        total_weight = sum(weights)
        probabilities = [w / total_weight for w in weights]
        
        # Probabilistically choose a hotspot
        chosen_hotspot = np.random.choice(hotspots_in_city, p=probabilities)

    # Now, generate the final coordinates
    if chosen_hotspot:
        # Increase the geographic "bleed" for more realism
        withdrawal_lat = chosen_hotspot['lat'] + np.random.normal(0, 0.015)
        withdrawal_lon = chosen_hotspot['lon'] + np.random.normal(0, 0.015)
    else:
        # This handles the "NOISE_CHANCE" cases, creating a truly random outlier
        withdrawal_lat = city_info['lat'] + np.random.normal(0, 0.2)
        withdrawal_lon = city_info['lon'] + np.random.normal(0, 0.2)

    data.append([timestamp, city_name, crime_type, amount_stolen, 
                 complainant_lat, complainant_lon, 
                 withdrawal_lat, withdrawal_lon])

print(f"{NUM_RECORDS} complex records generated in memory.")

# --- Create and Save DataFrame ---
columns = ['timestamp', 'city', 'crime_type', 'amount_stolen', 
           'complainant_lat', 'complainant_lon', 
           'withdrawal_lat', 'withdrawal_lon']
df = pd.DataFrame(data, columns=columns)
output_filename = 'cybercrime_complaints_complex.csv' # Use a new filename
df.to_csv(output_filename, index=False)
print(f"DataFrame created and saved to '{output_filename}' successfully.")

# --- Display a sample of the data to verify ---
print("\n--- Data Sample ---")
display(df.head())