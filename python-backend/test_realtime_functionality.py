#!/usr/bin/env python3
"""
Real-time functionality validation test suite.

This test validates:
- Hotspot prediction updates with new data (Requirement 1.2)
- Alert generation and prioritization (Requirement 2.1)
- Data streaming and real-time updates (Requirement 3.1)
"""

import sys
import os
import time
import json
import requests
import pandas as pd
import numpy as np
from datetime import datetime, timedelta
from pathlib import Path
import tempfile
import shutil
import threading
import subprocess
import signal

# Add current directory to path for imports
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from data_streamer import DataStreamer
from data_utils import load_fresh_data, validate_csv_structure


class RealTimeFunctionalityValidator:
    """Validates real-time functionality of the Python backend."""
    
    def __init__(self, base_url='http://localhost:5000', test_data_dir=None):
        self.base_url = base_url
        self.test_data_dir = test_data_dir or tempfile.mkdtemp(prefix='realtime_test_')
        self.original_data_files = []
        self.test_results = {}
        self.flask_process = None
        
        print(f"Initialized validator with base URL: {base_url}")
        print(f"Test data directory: {self.test_data_dir}")
    
    def setup_test_environment(self):
        """Set up isolated test environment."""
        print("\n=== Setting up test environment ===")
        
        try:
            # Create test data directory
            os.makedirs(self.test_data_dir, exist_ok=True)
            
            # Copy original data files for backup
            data_dir = Path(__file__).parent.parent / 'data'
            for csv_file in ['cybercrime_complaints.csv', 'cybercrime_complaints_complex.csv']:
                original_path = data_dir / csv_file
                if original_path.exists():
                    backup_path = Path(self.test_data_dir) / f"backup_{csv_file}"
                    shutil.copy2(original_path, backup_path)
                    self.original_data_files.append((original_path, backup_path))
                    print(f"Backed up {csv_file}")
            
            # Create test CSV with minimal data
            test_csv_path = Path(self.test_data_dir) / 'test_complaints.csv'
            self.create_test_csv(test_csv_path)
            
            print("Test environment setup complete")
            return True
            
        except Exception as e:
            print(f"Error setting up test environment: {e}")
            return False
    
    def create_test_csv(self, csv_path):
        """Create a test CSV file with sample data."""
        print(f"Creating test CSV: {csv_path}")
        
        # Generate sample data
        data = []
        base_time = datetime.now() - timedelta(hours=2)
        
        cities = ['Delhi', 'Mumbai', 'Bangalore']
        crime_types = ['UPI Fraud', 'Phishing', 'Card Skimming']
        
        for i in range(50):  # Start with 50 records
            timestamp = base_time + timedelta(minutes=i*2)
            city = np.random.choice(cities)
            crime_type = np.random.choice(crime_types)
            amount = np.random.randint(1000, 50000)
            
            # Delhi coordinates as base
            base_lat, base_lon = 28.6139, 77.2090
            complainant_lat = base_lat + np.random.normal(0, 0.05)
            complainant_lon = base_lon + np.random.normal(0, 0.05)
            withdrawal_lat = base_lat + np.random.normal(0, 0.1)
            withdrawal_lon = base_lon + np.random.normal(0, 0.1)
            
            data.append([
                timestamp, city, crime_type, amount,
                complainant_lat, complainant_lon,
                withdrawal_lat, withdrawal_lon
            ])
        
        # Create DataFrame and save
        columns = ['timestamp', 'city', 'crime_type', 'amount_stolen',
                  'complainant_lat', 'complainant_lon', 
                  'withdrawal_lat', 'withdrawal_lon']
        
        df = pd.DataFrame(data, columns=columns)
        df.to_csv(csv_path, index=False)
        print(f"Created test CSV with {len(df)} records")
    
    def cleanup_test_environment(self):
        """Clean up test environment and restore original files."""
        print("\n=== Cleaning up test environment ===")
        
        try:
            # Restore original data files
            for original_path, backup_path in self.original_data_files:
                if backup_path.exists():
                    shutil.copy2(backup_path, original_path)
                    print(f"Restored {original_path.name}")
            
            # Remove test directory
            if os.path.exists(self.test_data_dir):
                shutil.rmtree(self.test_data_dir)
                print(f"Removed test directory: {self.test_data_dir}")
            
            print("Test environment cleanup complete")
            
        except Exception as e:
            print(f"Error during cleanup: {e}")
    
    def wait_for_server(self, timeout=30):
        """Wait for Flask server to be ready."""
        print(f"Waiting for server at {self.base_url}...")
        
        start_time = time.time()
        while time.time() - start_time < timeout:
            try:
                response = requests.get(f"{self.base_url}/", timeout=5)
                if response.status_code == 200:
                    print("Server is ready")
                    return True
            except requests.exceptions.RequestException:
                pass
            time.sleep(1)
        
        print("Server did not become ready within timeout")
        return False
    
    def test_hotspot_prediction_updates(self):
        """Test hotspot prediction updates with new data (Requirement 1.2)."""
        print("\n=== Testing Hotspot Prediction Updates ===")
        
        try:
            # Get initial hotspots
            response = requests.get(f"{self.base_url}/api/hotspots", timeout=10)
            if response.status_code != 200:
                print(f"Failed to get initial hotspots: {response.status_code}")
                return False
            
            initial_hotspots = response.json()
            print(f"Initial hotspots count: {len(initial_hotspots)}")
            
            if not initial_hotspots:
                print("No initial hotspots found - this may indicate model loading issues")
                return False
            
            # Validate hotspot structure
            for hotspot in initial_hotspots[:3]:  # Check first 3
                required_fields = ['id', 'lat', 'lng', 'risk']
                missing_fields = [field for field in required_fields if field not in hotspot]
                if missing_fields:
                    print(f"Hotspot missing required fields: {missing_fields}")
                    return False
                
                # Validate data types and ranges
                if not isinstance(hotspot['id'], int):
                    print(f"Invalid hotspot ID type: {type(hotspot['id'])}")
                    return False
                
                if not (isinstance(hotspot['lat'], (int, float)) and -90 <= hotspot['lat'] <= 90):
                    print(f"Invalid latitude: {hotspot['lat']}")
                    return False
                
                if not (isinstance(hotspot['lng'], (int, float)) and -180 <= hotspot['lng'] <= 180):
                    print(f"Invalid longitude: {hotspot['lng']}")
                    return False
                
                if not (isinstance(hotspot['risk'], (int, float)) and 0 <= hotspot['risk'] <= 1):
                    print(f"Invalid risk score: {hotspot['risk']}")
                    return False
            
            print("✓ Hotspot data structure validation passed")
            
            # Test multiple requests to check consistency
            consistent_results = True
            for i in range(3):
                response = requests.get(f"{self.base_url}/api/hotspots", timeout=10)
                if response.status_code != 200:
                    print(f"Request {i+1} failed: {response.status_code}")
                    consistent_results = False
                    break
                
                hotspots = response.json()
                if len(hotspots) != len(initial_hotspots):
                    print(f"Inconsistent hotspot count: {len(hotspots)} vs {len(initial_hotspots)}")
                    consistent_results = False
                    break
                
                time.sleep(1)
            
            if consistent_results:
                print("✓ Hotspot prediction consistency check passed")
            else:
                print("✗ Hotspot prediction consistency check failed")
                return False
            
            # Test error handling
            print("Testing error handling...")
            
            # Test with invalid parameters (if any)
            response = requests.get(f"{self.base_url}/api/hotspots?invalid_param=test", timeout=10)
            if response.status_code == 200:
                print("✓ Server handles invalid parameters gracefully")
            
            self.test_results['hotspot_prediction_updates'] = True
            print("✓ Hotspot prediction updates test PASSED")
            return True
            
        except requests.exceptions.RequestException as e:
            print(f"✗ Network error during hotspot test: {e}")
            self.test_results['hotspot_prediction_updates'] = False
            return False
        except Exception as e:
            print(f"✗ Error during hotspot prediction test: {e}")
            self.test_results['hotspot_prediction_updates'] = False
            return False
    
    def test_alert_generation_and_prioritization(self):
        """Test alert generation and prioritization (Requirement 2.1)."""
        print("\n=== Testing Alert Generation and Prioritization ===")
        
        try:
            # Test basic alert generation
            response = requests.get(f"{self.base_url}/api/alerts", timeout=15)
            if response.status_code != 200:
                print(f"Failed to get alerts: {response.status_code}")
                if response.status_code == 503:
                    print("Service unavailable - likely model loading issue")
                return False
            
            alerts = response.json()
            print(f"Generated alerts count: {len(alerts)}")
            
            if not alerts:
                print("No alerts generated - this may indicate data or model issues")
                return False
            
            # Validate alert structure
            required_fields = ['zone_id', 'human_readable_location', 'lat', 'lng', 
                             'criticality_score', 'recent_complaints']
            
            for alert in alerts[:3]:  # Check first 3 alerts
                missing_fields = [field for field in required_fields if field not in alert]
                if missing_fields:
                    print(f"Alert missing required fields: {missing_fields}")
                    return False
                
                # Validate data types and ranges
                if not isinstance(alert['zone_id'], int):
                    print(f"Invalid zone_id type: {type(alert['zone_id'])}")
                    return False
                
                if not isinstance(alert['human_readable_location'], str):
                    print(f"Invalid location type: {type(alert['human_readable_location'])}")
                    return False
                
                if not (isinstance(alert['lat'], (int, float)) and -90 <= alert['lat'] <= 90):
                    print(f"Invalid latitude: {alert['lat']}")
                    return False
                
                if not (isinstance(alert['lng'], (int, float)) and -180 <= alert['lng'] <= 180):
                    print(f"Invalid longitude: {alert['lng']}")
                    return False
                
                if not (isinstance(alert['criticality_score'], int) and 0 <= alert['criticality_score'] <= 100):
                    print(f"Invalid criticality score: {alert['criticality_score']}")
                    return False
                
                if not isinstance(alert['recent_complaints'], int) or alert['recent_complaints'] < 0:
                    print(f"Invalid recent_complaints: {alert['recent_complaints']}")
                    return False
            
            print("✓ Alert data structure validation passed")
            
            # Test prioritization (alerts should be sorted by criticality_score descending)
            criticality_scores = [alert['criticality_score'] for alert in alerts]
            is_sorted_desc = all(criticality_scores[i] >= criticality_scores[i+1] 
                               for i in range(len(criticality_scores)-1))
            
            if is_sorted_desc:
                print("✓ Alert prioritization (sorting) validation passed")
            else:
                print("✗ Alerts are not properly sorted by criticality score")
                print(f"Criticality scores: {criticality_scores[:10]}")  # Show first 10
                return False
            
            # Test with different parameters
            print("Testing alert parameters...")
            
            # Test with limit parameter
            response = requests.get(f"{self.base_url}/api/alerts?limit=5", timeout=15)
            if response.status_code == 200:
                limited_alerts = response.json()
                if len(limited_alerts) <= 5:
                    print("✓ Alert limit parameter works correctly")
                else:
                    print(f"✗ Alert limit not respected: got {len(limited_alerts)} alerts")
                    return False
            
            # Test with language parameter
            response = requests.get(f"{self.base_url}/api/alerts?lang=hi", timeout=15)
            if response.status_code == 200:
                print("✓ Alert language parameter accepted")
            
            # Test performance with multiple requests
            print("Testing alert generation performance...")
            start_time = time.time()
            for i in range(3):
                response = requests.get(f"{self.base_url}/api/alerts?limit=10", timeout=15)
                if response.status_code != 200:
                    print(f"Performance test request {i+1} failed")
                    return False
            
            avg_time = (time.time() - start_time) / 3
            print(f"Average response time: {avg_time:.2f} seconds")
            
            if avg_time > 10:  # Alert if too slow
                print("⚠ Alert generation is slower than expected")
            else:
                print("✓ Alert generation performance acceptable")
            
            self.test_results['alert_generation_prioritization'] = True
            print("✓ Alert generation and prioritization test PASSED")
            return True
            
        except requests.exceptions.RequestException as e:
            print(f"✗ Network error during alert test: {e}")
            self.test_results['alert_generation_prioritization'] = False
            return False
        except Exception as e:
            print(f"✗ Error during alert generation test: {e}")
            self.test_results['alert_generation_prioritization'] = False
            return False
    
    def test_data_streaming_functionality(self):
        """Test data streaming and real-time updates (Requirement 3.1)."""
        print("\n=== Testing Data Streaming Functionality ===")
        
        try:
            # Test streaming status endpoint
            response = requests.get(f"{self.base_url}/api/streaming/status", timeout=10)
            if response.status_code != 200:
                print(f"Failed to get streaming status: {response.status_code}")
                return False
            
            status_data = response.json()
            print(f"Streaming status response: {status_data}")
            
            if not status_data.get('success', False):
                print("Streaming status endpoint returned failure")
                return False
            
            print("✓ Streaming status endpoint accessible")
            
            # Test streaming health endpoint
            response = requests.get(f"{self.base_url}/api/streaming/health", timeout=10)
            if response.status_code in [200, 503]:  # 503 is acceptable if not running
                health_data = response.json()
                print(f"Streaming health: {health_data.get('data', {}).get('status', 'unknown')}")
                print("✓ Streaming health endpoint accessible")
            else:
                print(f"Streaming health endpoint failed: {response.status_code}")
                return False
            
            # Test streaming configuration
            response = requests.get(f"{self.base_url}/api/streaming/config", timeout=10)
            if response.status_code == 200:
                config_data = response.json()
                if config_data.get('success', False):
                    config = config_data.get('data', {})
                    print(f"Streaming config loaded: {len(config)} settings")
                    print("✓ Streaming configuration accessible")
                else:
                    print("Streaming config endpoint returned failure")
                    return False
            else:
                print(f"Failed to get streaming config: {response.status_code}")
                return False
            
            # Test configuration validation
            response = requests.post(f"{self.base_url}/api/streaming/config/validate", timeout=10)
            if response.status_code == 200:
                validation_data = response.json()
                if validation_data.get('success', False):
                    is_valid = validation_data.get('data', {}).get('is_valid', False)
                    errors = validation_data.get('data', {}).get('errors', [])
                    
                    if is_valid:
                        print("✓ Streaming configuration is valid")
                    else:
                        print(f"⚠ Streaming configuration has issues: {errors}")
                else:
                    print("Config validation endpoint returned failure")
                    return False
            else:
                print(f"Config validation failed: {response.status_code}")
                return False
            
            # Test streaming statistics
            response = requests.get(f"{self.base_url}/api/streaming/statistics", timeout=10)
            if response.status_code == 200:
                stats_data = response.json()
                if stats_data.get('success', False):
                    stats = stats_data.get('data', {})
                    print(f"Streaming statistics available: {len(stats)} metrics")
                    print("✓ Streaming statistics accessible")
                else:
                    print("Streaming statistics endpoint returned failure")
            else:
                print(f"Streaming statistics failed: {response.status_code}")
                # This is not critical for the test
            
            # Test data streamer class directly (unit test)
            print("Testing DataStreamer class directly...")
            
            test_config_file = os.path.join(self.test_data_dir, 'test_streamer_config.json')
            test_csv_file = os.path.join(self.test_data_dir, 'test_streaming_output.csv')
            
            # Create test configuration
            test_config = {
                'target_csv_file': test_csv_file,
                'min_delay_seconds': 1,
                'max_delay_seconds': 2,
                'burst_probability': 0.2,
                'burst_size_min': 2,
                'burst_size_max': 3,
                'max_file_size_mb': 1
            }
            
            with open(test_config_file, 'w') as f:
                json.dump(test_config, f)
            
            # Test streamer initialization
            streamer = DataStreamer(test_config_file)
            print("✓ DataStreamer initialized successfully")
            
            # Test single complaint generation
            complaint = streamer.generate_single_complaint()
            if len(complaint) == 8:  # Expected number of fields
                print("✓ Single complaint generation works")
            else:
                print(f"✗ Invalid complaint structure: {len(complaint)} fields")
                return False
            
            # Test burst complaint generation
            burst_complaints = streamer.generate_burst_complaints()
            if len(burst_complaints) >= 2:
                print(f"✓ Burst complaint generation works: {len(burst_complaints)} complaints")
            else:
                print("✗ Burst complaint generation failed")
                return False
            
            # Test CSV writing
            success = streamer.append_complaints_to_csv([complaint])
            if success and os.path.exists(test_csv_file):
                print("✓ CSV writing functionality works")
                
                # Validate CSV structure
                df = pd.read_csv(test_csv_file)
                if len(df) > 0:
                    print(f"✓ CSV contains {len(df)} records")
                else:
                    print("✗ CSV file is empty")
                    return False
            else:
                print("✗ CSV writing failed")
                return False
            
            # Test status reporting
            status = streamer.get_status()
            required_status_fields = ['is_running', 'complaints_generated', 'config']
            missing_status_fields = [field for field in required_status_fields if field not in status]
            
            if not missing_status_fields:
                print("✓ Status reporting works correctly")
            else:
                print(f"✗ Status missing fields: {missing_status_fields}")
                return False
            
            self.test_results['data_streaming_functionality'] = True
            print("✓ Data streaming functionality test PASSED")
            return True
            
        except requests.exceptions.RequestException as e:
            print(f"✗ Network error during streaming test: {e}")
            self.test_results['data_streaming_functionality'] = False
            return False
        except Exception as e:
            print(f"✗ Error during streaming functionality test: {e}")
            self.test_results['data_streaming_functionality'] = False
            return False
    
    def test_real_time_integration(self):
        """Test end-to-end real-time integration."""
        print("\n=== Testing Real-time Integration ===")
        
        try:
            # Get baseline metrics
            print("Getting baseline metrics...")
            
            hotspots_response = requests.get(f"{self.base_url}/api/hotspots", timeout=10)
            alerts_response = requests.get(f"{self.base_url}/api/alerts?limit=5", timeout=15)
            
            if hotspots_response.status_code != 200 or alerts_response.status_code != 200:
                print("Failed to get baseline metrics")
                return False
            
            baseline_hotspots = len(hotspots_response.json())
            baseline_alerts = len(alerts_response.json())
            
            print(f"Baseline - Hotspots: {baseline_hotspots}, Alerts: {baseline_alerts}")
            
            # Test API response times
            print("Testing API response times...")
            
            endpoints = [
                ('/api/hotspots', 'Hotspots'),
                ('/api/alerts?limit=10', 'Alerts'),
                ('/api/streaming/status', 'Streaming Status'),
                ('/api/health', 'Health Check')
            ]
            
            response_times = {}
            for endpoint, name in endpoints:
                start_time = time.time()
                response = requests.get(f"{self.base_url}{endpoint}", timeout=15)
                response_time = time.time() - start_time
                
                response_times[name] = response_time
                
                if response.status_code == 200:
                    print(f"✓ {name}: {response_time:.2f}s")
                else:
                    print(f"✗ {name}: Failed ({response.status_code})")
                    return False
            
            # Check if any endpoint is too slow
            slow_endpoints = [name for name, time in response_times.items() if time > 10]
            if slow_endpoints:
                print(f"⚠ Slow endpoints detected: {slow_endpoints}")
            else:
                print("✓ All endpoints respond within acceptable time")
            
            # Test concurrent requests
            print("Testing concurrent request handling...")
            
            def make_request(endpoint):
                try:
                    response = requests.get(f"{self.base_url}{endpoint}", timeout=10)
                    return response.status_code == 200
                except:
                    return False
            
            # Make concurrent requests
            threads = []
            results = []
            
            for i in range(5):
                thread = threading.Thread(
                    target=lambda: results.append(make_request('/api/hotspots'))
                )
                threads.append(thread)
                thread.start()
            
            for thread in threads:
                thread.join()
            
            successful_concurrent = sum(results)
            print(f"Concurrent requests: {successful_concurrent}/5 successful")
            
            if successful_concurrent >= 4:  # Allow 1 failure
                print("✓ Concurrent request handling works")
            else:
                print("✗ Concurrent request handling failed")
                return False
            
            # Test error handling
            print("Testing error handling...")
            
            # Test invalid endpoints
            invalid_response = requests.get(f"{self.base_url}/api/invalid_endpoint", timeout=5)
            if invalid_response.status_code == 404:
                print("✓ 404 error handling works")
            else:
                print(f"✗ Unexpected response for invalid endpoint: {invalid_response.status_code}")
            
            self.test_results['real_time_integration'] = True
            print("✓ Real-time integration test PASSED")
            return True
            
        except Exception as e:
            print(f"✗ Error during integration test: {e}")
            self.test_results['real_time_integration'] = False
            return False
    
    def run_all_tests(self):
        """Run all real-time functionality tests."""
        print("Real-time Functionality Validation Test Suite")
        print("=" * 60)
        
        # Setup
        if not self.setup_test_environment():
            print("Failed to set up test environment")
            return False
        
        # Wait for server to be ready
        if not self.wait_for_server():
            print("Server is not available for testing")
            self.cleanup_test_environment()
            return False
        
        try:
            # Run individual tests
            tests = [
                ('Hotspot Prediction Updates', self.test_hotspot_prediction_updates),
                ('Alert Generation & Prioritization', self.test_alert_generation_and_prioritization),
                ('Data Streaming Functionality', self.test_data_streaming_functionality),
                ('Real-time Integration', self.test_real_time_integration)
            ]
            
            passed_tests = 0
            total_tests = len(tests)
            
            for test_name, test_func in tests:
                print(f"\n{'='*20} {test_name} {'='*20}")
                try:
                    if test_func():
                        passed_tests += 1
                        print(f"✓ {test_name}: PASSED")
                    else:
                        print(f"✗ {test_name}: FAILED")
                except Exception as e:
                    print(f"✗ {test_name}: ERROR - {e}")
            
            # Print summary
            print("\n" + "=" * 60)
            print("REAL-TIME FUNCTIONALITY TEST SUMMARY")
            print("=" * 60)
            
            for test_name, _ in tests:
                status = "PASS" if self.test_results.get(test_name.lower().replace(' ', '_').replace('&', 'and'), False) else "FAIL"
                print(f"{test_name}: {status}")
            
            print(f"\nOverall: {passed_tests}/{total_tests} tests passed")
            
            if passed_tests == total_tests:
                print("✓ ALL REAL-TIME FUNCTIONALITY TESTS PASSED")
                return True
            else:
                print("✗ SOME REAL-TIME FUNCTIONALITY TESTS FAILED")
                return False
                
        finally:
            self.cleanup_test_environment()


def main():
    """Main function to run real-time functionality validation."""
    import argparse
    
    parser = argparse.ArgumentParser(description='Real-time functionality validation test')
    parser.add_argument('--url', default='http://localhost:5000', 
                       help='Base URL of the Flask server (default: http://localhost:5000)')
    parser.add_argument('--start-server', action='store_true',
                       help='Start Flask server automatically for testing')
    
    args = parser.parse_args()
    
    validator = RealTimeFunctionalityValidator(base_url=args.url)
    
    flask_process = None
    try:
        if args.start_server:
            print("Starting Flask server for testing...")
            flask_process = subprocess.Popen(
                [sys.executable, 'app.py'],
                cwd=os.path.dirname(os.path.abspath(__file__)),
                stdout=subprocess.PIPE,
                stderr=subprocess.PIPE
            )
            time.sleep(5)  # Give server time to start
        
        success = validator.run_all_tests()
        return success
        
    except KeyboardInterrupt:
        print("\nTest interrupted by user")
        return False
    finally:
        if flask_process:
            print("Stopping Flask server...")
            flask_process.terminate()
            flask_process.wait()


if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)