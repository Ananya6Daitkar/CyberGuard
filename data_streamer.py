import pandas as pd
import numpy as np
import random
import time
from datetime import datetime, timedelta

# --- CONFIGURATION ---
TARGET_CSV_FILE = 'cybercrime_complaints_complex.csv'
MIN_DELAY_SECONDS = 5
MAX_DELAY_SECONDS = 12

# --- DATA STRUCTURES (EXPANDED FOR MORE DIVERSITY) ---
CITY_CENTERS = {
    'Delhi': {'lat': 28.6139, 'lon': 77.2090, 'nearby': ['Mumbai', 'Jaipur']},
    'Mumbai': {'lat': 19.0760, 'lon': 72.8777, 'nearby': ['Delhi', 'Hyderabad', 'Pune', 'Ahmedabad']},
    'Bangalore': {'lat': 12.9716, 'lon': 77.5946, 'nearby': ['Hyderabad', 'Chennai']},
    'Hyderabad': {'lat': 17.3850, 'lon': 78.4867, 'nearby': ['Mumbai', 'Bangalore', 'Chennai']},
    'Kolkata': {'lat': 22.5726, 'lon': 88.3639, 'nearby': []},
    'Pune': {'lat': 18.5204, 'lon': 73.8567, 'nearby': ['Mumbai']},
    'Chennai': {'lat': 13.0827, 'lon': 80.2707, 'nearby': ['Bangalore', 'Hyderabad']},
    'Ahmedabad': {'lat': 23.0225, 'lon': 72.5714, 'nearby': ['Mumbai']},
    'Jaipur': {'lat': 26.9124, 'lon': 75.7873, 'nearby': ['Delhi']}
}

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
    ],
    'Pune': [
        {'name': 'Hinjewadi IT Park', 'lat': 18.5912, 'lon': 73.7389, 'popularity': 0.8, 'crime_affinity': {'UPI Fraud': 1.7, 'Phishing': 1.2}},
        {'name': 'Viman Nagar', 'lat': 18.5679, 'lon': 73.9143, 'popularity': 0.2, 'crime_affinity': {}}
    ],
    'Chennai': [
        {'name': 'T. Nagar', 'lat': 13.0398, 'lon': 80.2339, 'popularity': 0.6, 'crime_affinity': {'Card Skimming': 1.6}},
        {'name': 'OMR - IT Corridor', 'lat': 12.9261, 'lon': 80.2281, 'popularity': 0.4, 'crime_affinity': {'UPI Fraud': 1.4}}
    ],
    'Ahmedabad': [
        {'name': 'SG Highway', 'lat': 23.0384, 'lon': 72.5085, 'popularity': 0.9, 'crime_affinity': {'UPI Fraud': 1.5, 'Loan App Fraud': 1.3}},
        {'name': 'GIFT City', 'lat': 23.1610, 'lon': 72.7099, 'popularity': 0.1, 'crime_affinity': {}}
    ],
    'Jaipur': [
        {'name': 'C-Scheme', 'lat': 26.9039, 'lon': 75.7901, 'popularity': 0.7, 'crime_affinity': {'Phishing': 1.4}},
        {'name': 'Malviya Nagar', 'lat': 26.8519, 'lon': 75.8033, 'popularity': 0.3, 'crime_affinity': {'Card Skimming': 1.3}}
    ]
}

def generate_single_complaint():
    """Generates one row of realistic cybercrime data."""
    SOPHISTICATION_CHANCE = 0.08
    NOISE_CHANCE = 0.15

    current_hour = datetime.now().hour

    if 9 <= current_hour <= 18:
        crime_type = np.random.choice(['UPI Fraud', 'Phishing', 'Card Skimming'],
                                      p=[0.6, 0.2, 0.2])
    else:
        crime_type = np.random.choice(['Card Skimming', 'Phishing', 'UPI Fraud'],
                                      p=[0.5, 0.3, 0.2])

    city_name = random.choice(list(CITY_CENTERS.keys()))
    city_info = CITY_CENTERS[city_name]

    timestamp = datetime.now() - timedelta(seconds=random.randint(0, 3600))

    complainant_lat = city_info['lat'] + np.random.normal(0, 0.05)
    complainant_lon = city_info['lon'] + np.random.normal(0, 0.05)
    amount_stolen = round(np.random.uniform(500, 50000))

    chosen_hotspot = None
    if city_info['nearby'] and random.random() < SOPHISTICATION_CHANCE:
        target_city = random.choice(city_info['nearby'])
        chosen_hotspot = random.choice(WITHDRAWAL_HOTSPOTS[target_city])
    elif random.random() < NOISE_CHANCE:
        chosen_hotspot = None
    else:
        hotspots_in_city = WITHDRAWAL_HOTSPOTS[city_name]
        weights = [spot['popularity'] * spot.get('crime_affinity', {}).get(crime_type, 1.0) for spot in hotspots_in_city]
        total_weight = sum(weights)
        if total_weight > 0:
            probabilities = [w / total_weight for w in weights]
            chosen_hotspot = np.random.choice(hotspots_in_city, p=probabilities)
        else:
            chosen_hotspot = random.choice(hotspots_in_city)

    if chosen_hotspot:
        withdrawal_lat = chosen_hotspot['lat'] + np.random.normal(0, 0.015)
        withdrawal_lon = chosen_hotspot['lon'] + np.random.normal(0, 0.015)
    else:
        withdrawal_lat = city_info['lat'] + np.random.normal(0, 0.2)
        withdrawal_lon = city_info['lon'] + np.random.normal(0, 0.2)

    return [timestamp, city_name, crime_type, amount_stolen,
            complainant_lat, complainant_lon,
            withdrawal_lat, withdrawal_lon]

def start_streaming():
    print("--- Live Cybercrime Data Streamer ---")
    print(f"Target file: {TARGET_CSV_FILE}")
    print("Starting stream... Press Ctrl+C to stop.")

    columns = ['timestamp', 'city', 'crime_type', 'amount_stolen',
               'complainant_lat', 'complainant_lon',
               'withdrawal_lat', 'withdrawal_lon']

    try:
        try:
            pd.read_csv(TARGET_CSV_FILE, nrows=1)
            header_needed = False
        except FileNotFoundError:
            print("Target file not found. Creating it with a header.")
            header_needed = True

        while True:
            new_data_row = generate_single_complaint()
            new_df = pd.DataFrame([new_data_row], columns=columns)
            
            new_df.to_csv(TARGET_CSV_FILE, mode='a', header=header_needed, index=False)
            header_needed = False # Ensure header is not written again
            
            current_time = datetime.now().strftime('%Y-%m-%d %H:%M:%S')
            print(f"[{current_time}] Appended 1 new complaint to the dataset.")
            
            sleep_duration = random.uniform(MIN_DELAY_SECONDS, MAX_DELAY_SECONDS)
            time.sleep(sleep_duration)

    except KeyboardInterrupt:
        print("\nStream stopped by user.")
    except Exception as e:
        print(f"\nAn unexpected error occurred: {e}")
    return {"status": "Data streaming started"}

