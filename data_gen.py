import pandas as pd
import numpy as np
from datetime import datetime, timedelta

# Function to generate synthetic data
def generate_data(num_records=100):
    data = []
    for _ in range(num_records):
        timestamp = datetime.now() - timedelta(seconds=np.random.randint(0, 3600))
        city = np.random.choice(['Delhi', 'Mumbai', 'Bangalore', 'Hyderabad'])
        crime_type = np.random.choice(['UPI Fraud', 'Phishing', 'Card Skimming', 'Loan App Fraud'])
        amount_stolen = np.random.uniform(500, 50000)
        complainant_lat = np.random.uniform(28.5, 28.7)  # Example latitude for Delhi
        complainant_lon = np.random.uniform(77.1, 77.3)  # Example longitude for Delhi
        withdrawal_lat = np.random.uniform(28.5, 28.7)
        withdrawal_lon = np.random.uniform(77.1, 77.3)

        data.append([timestamp, city, crime_type, amount_stolen, complainant_lat, complainant_lon, withdrawal_lat, withdrawal_lon])

    return data

# Save generated data to a CSV file
def save_data_to_csv(file_name='cybercrime_complaints.csv'):
    data = generate_data(num_records=100)  # Generate 100 records
    df = pd.DataFrame(data, columns=['timestamp', 'city', 'crime_type', 'amount_stolen', 'complainant_lat', 'complainant_lon', 'withdrawal_lat', 'withdrawal_lon'])
    df.to_csv(file_name, index=False)
    print(f"Data saved to {file_name}")

# Run the function to generate and save data
if __name__ == "__main__":
    save_data_to_csv('cybercrime_complaints.csv')

