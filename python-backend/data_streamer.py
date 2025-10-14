import pandas as pd
import numpy as np
import random
import time
import os
import json
import logging
from datetime import datetime, timedelta
from typing import Dict, Any, Optional
from data_utils import validate_csv_structure, load_cybercrime_data

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# --- CONFIGURATION CLASS ---
class StreamerConfig:
    """Configuration management for the data streamer service."""
    
    def __init__(self, config_file: str = 'streamer_config.json'):
        self.config_file = config_file
        self.default_config = {
            'target_csv_file': 'data/cybercrime_complaints_complex.csv',
            'min_delay_seconds': 5,
            'max_delay_seconds': 12,
            'burst_probability': 0.1,
            'burst_size_min': 3,
            'burst_size_max': 5,
            'sophistication_chance': 0.08,
            'noise_chance': 0.15,
            'enable_logging': True,
            'log_level': 'INFO',
            'max_file_size_mb': 100,
            'backup_old_files': True
        }
        self.config = self.load_config()
    
    def load_config(self) -> Dict[str, Any]:
        """Load configuration from file or create default."""
        try:
            if os.path.exists(self.config_file):
                with open(self.config_file, 'r') as f:
                    config = json.load(f)
                # Merge with defaults to ensure all keys exist
                merged_config = self.default_config.copy()
                merged_config.update(config)
                logger.info(f"Loaded configuration from {self.config_file}")
                return merged_config
            else:
                logger.info(f"Config file {self.config_file} not found, using defaults")
                self.save_config(self.default_config)
                return self.default_config.copy()
        except Exception as e:
            logger.error(f"Error loading config: {e}, using defaults")
            return self.default_config.copy()
    
    def save_config(self, config: Optional[Dict[str, Any]] = None) -> bool:
        """Save current configuration to file."""
        try:
            config_to_save = config or self.config
            with open(self.config_file, 'w') as f:
                json.dump(config_to_save, f, indent=2)
            logger.info(f"Configuration saved to {self.config_file}")
            return True
        except Exception as e:
            logger.error(f"Error saving config: {e}")
            return False
    
    def update_config(self, updates: Dict[str, Any]) -> bool:
        """Update configuration with new values."""
        try:
            self.config.update(updates)
            return self.save_config()
        except Exception as e:
            logger.error(f"Error updating config: {e}")
            return False
    
    def get(self, key: str, default: Any = None) -> Any:
        """Get configuration value."""
        return self.config.get(key, default)
    
    def validate_config(self) -> tuple[bool, list[str]]:
        """Validate current configuration."""
        errors = []
        
        # Check file paths
        csv_file = self.get('target_csv_file')
        csv_dir = os.path.dirname(csv_file)
        if csv_dir and not os.path.exists(csv_dir):
            errors.append(f"Target CSV directory does not exist: {csv_dir}")
        
        # Check numeric ranges
        min_delay = self.get('min_delay_seconds', 0)
        max_delay = self.get('max_delay_seconds', 0)
        if min_delay >= max_delay:
            errors.append("min_delay_seconds must be less than max_delay_seconds")
        
        if min_delay < 1:
            errors.append("min_delay_seconds must be at least 1")
        
        # Check probabilities
        burst_prob = self.get('burst_probability', 0)
        if not 0 <= burst_prob <= 1:
            errors.append("burst_probability must be between 0 and 1")
        
        sophistication = self.get('sophistication_chance', 0)
        if not 0 <= sophistication <= 1:
            errors.append("sophistication_chance must be between 0 and 1")
        
        noise = self.get('noise_chance', 0)
        if not 0 <= noise <= 1:
            errors.append("noise_chance must be between 0 and 1")
        
        return len(errors) == 0, errors

# --- DATA STRUCTURES (Copied from the data generation notebook for consistency) ---
CITY_CENTERS = {
    'Delhi': {'lat': 28.6139, 'lon': 77.2090, 'nearby': ['Mumbai']},
    'Mumbai': {'lat': 19.0760, 'lon': 72.8777, 'nearby': ['Delhi', 'Hyderabad']},
    'Bangalore': {'lat': 12.9716, 'lon': 77.5946, 'nearby': ['Hyderabad']},
    'Hyderabad': {'lat': 17.3850, 'lon': 78.4867, 'nearby': ['Mumbai', 'Bangalore']},
    'Kolkata': {'lat': 22.5726, 'lon': 88.3639, 'nearby': []}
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
    ]
}

class DataStreamer:
    """Main data streaming service with configuration and error handling."""
    
    def __init__(self, config_file: str = 'streamer_config.json'):
        self.config = StreamerConfig(config_file)
        self.is_running = False
        self.complaints_generated = 0
        self.start_time = None
        self.last_error = None
        
        # Validate configuration on startup
        is_valid, errors = self.config.validate_config()
        if not is_valid:
            logger.error("Configuration validation failed:")
            for error in errors:
                logger.error(f"  - {error}")
            raise ValueError("Invalid configuration")
        
        logger.info("DataStreamer initialized successfully")
    
    def generate_single_complaint(self) -> list:
        """Generates one row of realistic cybercrime data using configuration."""
        try:
            sophistication_chance = self.config.get('sophistication_chance', 0.08)
            noise_chance = self.config.get('noise_chance', 0.15)
            
            current_hour = datetime.now().hour

            # More UPI fraud during business hours
            if 9 <= current_hour <= 18:
                crime_type = np.random.choice(['UPI Fraud', 'Phishing', 'Card Skimming'], 
                                              p=[0.6, 0.2, 0.2])
            else:
                crime_type = np.random.choice(['Card Skimming', 'Phishing', 'UPI Fraud'], 
                                              p=[0.5, 0.3, 0.2])
            
            city_name = random.choice(list(CITY_CENTERS.keys()))
            city_info = CITY_CENTERS[city_name]
            
            # Generate a very recent timestamp
            timestamp = datetime.now() - timedelta(seconds=random.randint(0, 3600))
            
            complainant_lat = city_info['lat'] + np.random.normal(0, 0.05)
            complainant_lon = city_info['lon'] + np.random.normal(0, 0.05)
            crime_type = np.random.choice(['UPI Fraud', 'Phishing', 'Card Skimming', 'Loan App Fraud'], 
                                        p=[0.4, 0.3, 0.2, 0.1])
            amount_stolen = round(np.random.uniform(500, 50000))
            
            chosen_hotspot = None
            if city_info['nearby'] and random.random() < sophistication_chance:
                target_city = random.choice(city_info['nearby'])
                chosen_hotspot = random.choice(WITHDRAWAL_HOTSPOTS[target_city])
            elif random.random() < noise_chance:
                chosen_hotspot = None
            else:
                hotspots_in_city = WITHDRAWAL_HOTSPOTS[city_name]
                weights = [spot['popularity'] * spot.get('crime_affinity', {}).get(crime_type, 1.0) 
                          for spot in hotspots_in_city]
                total_weight = sum(weights)
                probabilities = [w / total_weight for w in weights]
                chosen_hotspot = np.random.choice(hotspots_in_city, p=probabilities)

            if chosen_hotspot:
                withdrawal_lat = chosen_hotspot['lat'] + np.random.normal(0, 0.015)
                withdrawal_lon = chosen_hotspot['lon'] + np.random.normal(0, 0.015)
            else:
                withdrawal_lat = city_info['lat'] + np.random.normal(0, 0.2)
                withdrawal_lon = city_info['lon'] + np.random.normal(0, 0.2)
                
            return [timestamp, city_name, crime_type, amount_stolen, 
                    complainant_lat, complainant_lon, 
                    withdrawal_lat, withdrawal_lon]
        
        except Exception as e:
            logger.error(f"Error generating complaint data: {e}")
            self.last_error = str(e)
            raise
    
    def generate_burst_complaints(self) -> list:
        """Generate a burst of complaints from similar location."""
        try:
            burst_size = random.randint(
                self.config.get('burst_size_min', 3),
                self.config.get('burst_size_max', 5)
            )
            
            # Generate base complaint
            base_complaint = self.generate_single_complaint()
            complaints = [base_complaint]
            
            # Generate similar complaints
            for _ in range(burst_size - 1):
                complaint = base_complaint.copy()
                # Vary timestamp slightly
                complaint[0] = complaint[0] + timedelta(minutes=random.randint(-30, 30))
                # Vary location slightly
                complaint[4] += np.random.normal(0, 0.01)  # complainant_lat
                complaint[5] += np.random.normal(0, 0.01)  # complainant_lon
                complaint[6] += np.random.normal(0, 0.01)  # withdrawal_lat
                complaint[7] += np.random.normal(0, 0.01)  # withdrawal_lon
                # Vary amount slightly
                complaint[3] = max(100, complaint[3] + random.randint(-5000, 5000))
                complaints.append(complaint)
            
            logger.info(f"Generated burst of {len(complaints)} complaints")
            return complaints
            
        except Exception as e:
            logger.error(f"Error generating burst complaints: {e}")
            self.last_error = str(e)
            return [self.generate_single_complaint()]  # Fallback to single complaint
    
    def check_file_size(self) -> bool:
        """Check if target file size is within limits."""
        try:
            target_file = self.config.get('target_csv_file')
            if os.path.exists(target_file):
                size_mb = os.path.getsize(target_file) / (1024 * 1024)
                max_size = self.config.get('max_file_size_mb', 100)
                
                if size_mb > max_size:
                    logger.warning(f"File size ({size_mb:.1f}MB) exceeds limit ({max_size}MB)")
                    
                    if self.config.get('backup_old_files', True):
                        backup_name = f"{target_file}.backup_{datetime.now().strftime('%Y%m%d_%H%M%S')}"
                        os.rename(target_file, backup_name)
                        logger.info(f"Backed up large file to {backup_name}")
                        return True
                    else:
                        return False
            return True
        except Exception as e:
            logger.error(f"Error checking file size: {e}")
            return True  # Continue operation on error
    
    def append_complaints_to_csv(self, complaints: list) -> bool:
        """Append complaints to CSV file with error handling."""
        try:
            target_file = self.config.get('target_csv_file')
            columns = ['timestamp', 'city', 'crime_type', 'amount_stolen', 
                      'complainant_lat', 'complainant_lon', 
                      'withdrawal_lat', 'withdrawal_lon']
            
            # Check file size before writing
            if not self.check_file_size():
                logger.error("File size limit exceeded and backup disabled")
                return False
            
            # Create DataFrame
            new_df = pd.DataFrame(complaints, columns=columns)
            
            # Ensure target directory exists
            os.makedirs(os.path.dirname(target_file), exist_ok=True)
            
            # Append to CSV
            new_df.to_csv(target_file, mode='a', header=False, index=False)
            
            self.complaints_generated += len(complaints)
            logger.info(f"Appended {len(complaints)} complaints to {target_file}")
            return True
            
        except Exception as e:
            logger.error(f"Error appending to CSV: {e}")
            self.last_error = str(e)
            return False
    
    def get_status(self) -> Dict[str, Any]:
        """Get current streamer status."""
        return {
            'is_running': self.is_running,
            'complaints_generated': self.complaints_generated,
            'start_time': self.start_time.isoformat() if self.start_time else None,
            'uptime_seconds': (datetime.now() - self.start_time).total_seconds() if self.start_time else 0,
            'last_error': self.last_error,
            'config': self.config.config
        }
    
    def start_streaming(self) -> None:
        """Start the data streaming process."""
        logger.info("Starting data streaming service...")
        self.is_running = True
        self.start_time = datetime.now()
        self.complaints_generated = 0
        self.last_error = None
        
        try:
            while self.is_running:
                try:
                    # Check if we should generate a burst
                    burst_prob = self.config.get('burst_probability', 0.1)
                    if random.random() < burst_prob:
                        complaints = self.generate_burst_complaints()
                    else:
                        complaints = [self.generate_single_complaint()]
                    
                    # Append to CSV
                    if not self.append_complaints_to_csv(complaints):
                        logger.error("Failed to append complaints, continuing...")
                    
                    # Wait for next iteration
                    min_delay = self.config.get('min_delay_seconds', 5)
                    max_delay = self.config.get('max_delay_seconds', 12)
                    sleep_duration = random.uniform(min_delay, max_delay)
                    time.sleep(sleep_duration)
                    
                except KeyboardInterrupt:
                    logger.info("Received interrupt signal, stopping...")
                    break
                except Exception as e:
                    logger.error(f"Error in streaming loop: {e}")
                    self.last_error = str(e)
                    # Continue after error with a longer delay
                    time.sleep(30)
                    
        finally:
            self.is_running = False
            logger.info("Data streaming service stopped")
    
    def stop_streaming(self) -> None:
        """Stop the data streaming process."""
        logger.info("Stopping data streaming service...")
        self.is_running = False

# --- MAIN EXECUTION ---
def main():
    """Main function to run the data streamer."""
    print("--- Live Cybercrime Data Streamer ---")
    
    try:
        # Initialize streamer
        streamer = DataStreamer()
        
        # Print configuration
        print(f"Target file: {streamer.config.get('target_csv_file')}")
        print(f"Delay range: {streamer.config.get('min_delay_seconds')}-{streamer.config.get('max_delay_seconds')} seconds")
        print(f"Burst probability: {streamer.config.get('burst_probability')}")
        print("Starting stream... Press Ctrl+C to stop.")
        
        # Validate target file structure if it exists
        target_file = streamer.config.get('target_csv_file')
        if os.path.exists(target_file):
            is_valid, errors = validate_csv_structure(target_file)
            if not is_valid:
                print("WARNING: Target file structure validation failed:")
                for error in errors:
                    print(f"  - {error}")
                print("Continuing anyway - new data will be appended...")
        
        # Start streaming
        streamer.start_streaming()
        
    except KeyboardInterrupt:
        print("\nStream stopped by user.")
    except ValueError as e:
        print(f"\nConfiguration error: {e}")
        print("Please check your configuration file and try again.")
    except FileNotFoundError as e:
        print(f"\nFile error: {e}")
        print("Please ensure the target directory exists.")
    except Exception as e:
        print(f"\nUnexpected error: {e}")
        logger.exception("Unexpected error in main")


if __name__ == "__main__":
    main()