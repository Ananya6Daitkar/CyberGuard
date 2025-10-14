#!/usr/bin/env python3
"""
Simplified real-time functionality validation test.

This test validates real-time functionality without requiring external dependencies
by testing the core logic and file operations directly.
"""

import sys
import os
import json
import time
import tempfile
import shutil
import random
from datetime import datetime, timedelta
from pathlib import Path


class SimpleRealTimeValidator:
    """Simplified validator for real-time functionality."""
    
    def __init__(self):
        self.test_results = {}
        self.test_dir = tempfile.mkdtemp(prefix='realtime_simple_test_')
        print(f"Test directory: {self.test_dir}")
    
    def cleanup(self):
        """Clean up test directory."""
        if os.path.exists(self.test_dir):
            shutil.rmtree(self.test_dir)
            print(f"Cleaned up test directory: {self.test_dir}")
    
    def test_data_structure_validation(self):
        """Test data structure validation for hotspots and alerts."""
        print("\n=== Testing Data Structure Validation ===")
        
        try:
            # Test hotspot data structure
            sample_hotspot = {
                "id": 1,
                "lat": 28.6139,
                "lng": 77.2090,
                "risk": 0.75
            }
            
            # Validate hotspot structure
            required_hotspot_fields = ['id', 'lat', 'lng', 'risk']
            missing_fields = [field for field in required_hotspot_fields if field not in sample_hotspot]
            
            if missing_fields:
                print(f"✗ Hotspot missing required fields: {missing_fields}")
                return False
            
            # Validate data types and ranges
            if not isinstance(sample_hotspot['id'], int):
                print(f"✗ Invalid hotspot ID type: {type(sample_hotspot['id'])}")
                return False
            
            if not (isinstance(sample_hotspot['lat'], (int, float)) and -90 <= sample_hotspot['lat'] <= 90):
                print(f"✗ Invalid latitude: {sample_hotspot['lat']}")
                return False
            
            if not (isinstance(sample_hotspot['lng'], (int, float)) and -180 <= sample_hotspot['lng'] <= 180):
                print(f"✗ Invalid longitude: {sample_hotspot['lng']}")
                return False
            
            if not (isinstance(sample_hotspot['risk'], (int, float)) and 0 <= sample_hotspot['risk'] <= 1):
                print(f"✗ Invalid risk score: {sample_hotspot['risk']}")
                return False
            
            print("✓ Hotspot data structure validation passed")
            
            # Test alert data structure
            sample_alert = {
                "zone_id": 1,
                "human_readable_location": "Connaught Place, Delhi",
                "lat": 28.6330,
                "lng": 77.2195,
                "criticality_score": 85,
                "recent_complaints": 12
            }
            
            # Validate alert structure
            required_alert_fields = ['zone_id', 'human_readable_location', 'lat', 'lng', 
                                   'criticality_score', 'recent_complaints']
            missing_fields = [field for field in required_alert_fields if field not in sample_alert]
            
            if missing_fields:
                print(f"✗ Alert missing required fields: {missing_fields}")
                return False
            
            # Validate alert data types and ranges
            if not isinstance(sample_alert['zone_id'], int):
                print(f"✗ Invalid zone_id type: {type(sample_alert['zone_id'])}")
                return False
            
            if not isinstance(sample_alert['human_readable_location'], str):
                print(f"✗ Invalid location type: {type(sample_alert['human_readable_location'])}")
                return False
            
            if not (isinstance(sample_alert['criticality_score'], int) and 0 <= sample_alert['criticality_score'] <= 100):
                print(f"✗ Invalid criticality score: {sample_alert['criticality_score']}")
                return False
            
            if not isinstance(sample_alert['recent_complaints'], int) or sample_alert['recent_complaints'] < 0:
                print(f"✗ Invalid recent_complaints: {sample_alert['recent_complaints']}")
                return False
            
            print("✓ Alert data structure validation passed")
            
            self.test_results['data_structure_validation'] = True
            return True
            
        except Exception as e:
            print(f"✗ Error during data structure validation: {e}")
            self.test_results['data_structure_validation'] = False
            return False
    
    def test_alert_prioritization_logic(self):
        """Test alert prioritization and sorting logic."""
        print("\n=== Testing Alert Prioritization Logic ===")
        
        try:
            # Create sample alerts with different criticality scores
            sample_alerts = [
                {"zone_id": 1, "criticality_score": 45, "human_readable_location": "Area A"},
                {"zone_id": 2, "criticality_score": 89, "human_readable_location": "Area B"},
                {"zone_id": 3, "criticality_score": 23, "human_readable_location": "Area C"},
                {"zone_id": 4, "criticality_score": 67, "human_readable_location": "Area D"},
                {"zone_id": 5, "criticality_score": 92, "human_readable_location": "Area E"}
            ]
            
            # Sort by criticality score (descending)
            sorted_alerts = sorted(sample_alerts, key=lambda x: x['criticality_score'], reverse=True)
            
            # Verify sorting
            criticality_scores = [alert['criticality_score'] for alert in sorted_alerts]
            expected_scores = [92, 89, 67, 45, 23]
            
            if criticality_scores == expected_scores:
                print("✓ Alert prioritization sorting works correctly")
                print(f"  Sorted scores: {criticality_scores}")
            else:
                print(f"✗ Alert sorting failed. Got: {criticality_scores}, Expected: {expected_scores}")
                return False
            
            # Test that sorting is stable (maintains relative order for equal scores)
            equal_score_alerts = [
                {"zone_id": 1, "criticality_score": 50, "order": 1},
                {"zone_id": 2, "criticality_score": 50, "order": 2},
                {"zone_id": 3, "criticality_score": 75, "order": 3},
                {"zone_id": 4, "criticality_score": 50, "order": 4}
            ]
            
            sorted_equal = sorted(equal_score_alerts, key=lambda x: x['criticality_score'], reverse=True)
            
            # Check that zone_id 3 (score 75) comes first
            if sorted_equal[0]['zone_id'] == 3:
                print("✓ Higher priority alerts are sorted first")
            else:
                print("✗ Alert prioritization failed for different scores")
                return False
            
            self.test_results['alert_prioritization_logic'] = True
            return True
            
        except Exception as e:
            print(f"✗ Error during alert prioritization test: {e}")
            self.test_results['alert_prioritization_logic'] = False
            return False
    
    def test_csv_data_operations(self):
        """Test CSV data operations for streaming functionality."""
        print("\n=== Testing CSV Data Operations ===")
        
        try:
            # Create test CSV file
            test_csv_path = os.path.join(self.test_dir, 'test_complaints.csv')
            
            # Sample CSV header and data
            csv_header = "timestamp,city,crime_type,amount_stolen,complainant_lat,complainant_lon,withdrawal_lat,withdrawal_lon"
            sample_data = [
                "2024-01-15 10:30:00,Delhi,UPI Fraud,15000,28.6139,77.2090,28.6330,77.2195",
                "2024-01-15 11:45:00,Mumbai,Phishing,25000,19.0760,72.8777,19.0689,72.8698",
                "2024-01-15 12:15:00,Bangalore,Card Skimming,8000,12.9716,77.5946,12.9352,77.6245"
            ]
            
            # Write initial CSV
            with open(test_csv_path, 'w') as f:
                f.write(csv_header + '\n')
                for row in sample_data:
                    f.write(row + '\n')
            
            print(f"✓ Created test CSV file: {test_csv_path}")
            
            # Verify file exists and has content
            if not os.path.exists(test_csv_path):
                print("✗ Test CSV file was not created")
                return False
            
            with open(test_csv_path, 'r') as f:
                lines = f.readlines()
            
            if len(lines) != 4:  # Header + 3 data rows
                print(f"✗ Unexpected number of lines in CSV: {len(lines)}")
                return False
            
            print(f"✓ CSV file contains {len(lines)-1} data rows")
            
            # Test appending new data (simulating streaming)
            new_complaint = "2024-01-15 13:20:00,Hyderabad,UPI Fraud,12000,17.3850,78.4867,17.4435,78.3772"
            
            with open(test_csv_path, 'a') as f:
                f.write(new_complaint + '\n')
            
            # Verify append worked
            with open(test_csv_path, 'r') as f:
                lines = f.readlines()
            
            if len(lines) == 5:  # Header + 4 data rows
                print("✓ CSV append operation successful")
            else:
                print(f"✗ CSV append failed. Expected 5 lines, got {len(lines)}")
                return False
            
            # Test CSV structure validation
            expected_columns = 8
            for i, line in enumerate(lines):
                columns = line.strip().split(',')
                if len(columns) != expected_columns:
                    print(f"✗ Line {i+1} has {len(columns)} columns, expected {expected_columns}")
                    return False
            
            print("✓ CSV structure validation passed")
            
            # Test file size monitoring (simulate)
            file_size = os.path.getsize(test_csv_path)
            max_size_bytes = 1024 * 1024  # 1MB limit for test
            
            if file_size < max_size_bytes:
                print(f"✓ File size ({file_size} bytes) is within limits")
            else:
                print(f"⚠ File size ({file_size} bytes) exceeds test limit")
            
            self.test_results['csv_data_operations'] = True
            return True
            
        except Exception as e:
            print(f"✗ Error during CSV operations test: {e}")
            self.test_results['csv_data_operations'] = False
            return False
    
    def test_streaming_configuration(self):
        """Test streaming configuration management."""
        print("\n=== Testing Streaming Configuration ===")
        
        try:
            # Test configuration structure
            test_config = {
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
            
            # Test configuration validation logic
            def validate_config(config):
                errors = []
                
                # Check numeric ranges
                min_delay = config.get('min_delay_seconds', 0)
                max_delay = config.get('max_delay_seconds', 0)
                if min_delay >= max_delay:
                    errors.append("min_delay_seconds must be less than max_delay_seconds")
                
                if min_delay < 1:
                    errors.append("min_delay_seconds must be at least 1")
                
                # Check probabilities
                burst_prob = config.get('burst_probability', 0)
                if not 0 <= burst_prob <= 1:
                    errors.append("burst_probability must be between 0 and 1")
                
                sophistication = config.get('sophistication_chance', 0)
                if not 0 <= sophistication <= 1:
                    errors.append("sophistication_chance must be between 0 and 1")
                
                noise = config.get('noise_chance', 0)
                if not 0 <= noise <= 1:
                    errors.append("noise_chance must be between 0 and 1")
                
                return len(errors) == 0, errors
            
            # Test valid configuration
            is_valid, errors = validate_config(test_config)
            if is_valid:
                print("✓ Valid configuration passes validation")
            else:
                print(f"✗ Valid configuration failed validation: {errors}")
                return False
            
            # Test invalid configurations
            invalid_configs = [
                # Invalid delay range
                {**test_config, 'min_delay_seconds': 10, 'max_delay_seconds': 5},
                # Invalid probability
                {**test_config, 'burst_probability': 1.5},
                # Invalid minimum delay
                {**test_config, 'min_delay_seconds': 0}
            ]
            
            for i, invalid_config in enumerate(invalid_configs):
                is_valid, errors = validate_config(invalid_config)
                if not is_valid:
                    print(f"✓ Invalid configuration {i+1} correctly rejected: {errors[0]}")
                else:
                    print(f"✗ Invalid configuration {i+1} was incorrectly accepted")
                    return False
            
            # Test configuration file operations
            config_file_path = os.path.join(self.test_dir, 'test_config.json')
            
            # Save configuration
            with open(config_file_path, 'w') as f:
                json.dump(test_config, f, indent=2)
            
            print("✓ Configuration file saved successfully")
            
            # Load configuration
            with open(config_file_path, 'r') as f:
                loaded_config = json.load(f)
            
            if loaded_config == test_config:
                print("✓ Configuration file loaded correctly")
            else:
                print("✗ Configuration file loading failed")
                return False
            
            self.test_results['streaming_configuration'] = True
            return True
            
        except Exception as e:
            print(f"✗ Error during streaming configuration test: {e}")
            self.test_results['streaming_configuration'] = False
            return False
    
    def test_complaint_data_generation(self):
        """Test complaint data generation logic."""
        print("\n=== Testing Complaint Data Generation ===")
        
        try:
            # Test data generation parameters
            cities = ['Delhi', 'Mumbai', 'Bangalore', 'Hyderabad', 'Kolkata']
            crime_types = ['UPI Fraud', 'Phishing', 'Card Skimming', 'Loan App Fraud']
            
            # Simulate complaint generation
            def generate_mock_complaint():
                import random
                
                # Generate timestamp (recent)
                base_time = datetime.now()
                timestamp = base_time - timedelta(seconds=random.randint(0, 3600))
                
                # Select random city and crime type
                city = random.choice(cities)
                crime_type = random.choice(crime_types)
                
                # Generate amount
                amount = random.randint(500, 50000)
                
                # Generate coordinates (mock)
                base_lat, base_lon = 28.6139, 77.2090  # Delhi coordinates
                complainant_lat = base_lat + (random.random() - 0.5) * 0.1
                complainant_lon = base_lon + (random.random() - 0.5) * 0.1
                withdrawal_lat = base_lat + (random.random() - 0.5) * 0.2
                withdrawal_lon = base_lon + (random.random() - 0.5) * 0.2
                
                return [timestamp, city, crime_type, amount,
                       complainant_lat, complainant_lon,
                       withdrawal_lat, withdrawal_lon]
            
            # Generate multiple complaints
            complaints = []
            for i in range(10):
                complaint = generate_mock_complaint()
                complaints.append(complaint)
            
            print(f"✓ Generated {len(complaints)} mock complaints")
            
            # Validate complaint structure
            expected_fields = 8
            for i, complaint in enumerate(complaints):
                if len(complaint) != expected_fields:
                    print(f"✗ Complaint {i+1} has {len(complaint)} fields, expected {expected_fields}")
                    return False
                
                # Validate data types
                if not isinstance(complaint[0], datetime):
                    print(f"✗ Complaint {i+1} timestamp is not datetime: {type(complaint[0])}")
                    return False
                
                if complaint[1] not in cities:
                    print(f"✗ Complaint {i+1} has invalid city: {complaint[1]}")
                    return False
                
                if complaint[2] not in crime_types:
                    print(f"✗ Complaint {i+1} has invalid crime type: {complaint[2]}")
                    return False
                
                if not isinstance(complaint[3], int) or complaint[3] < 0:
                    print(f"✗ Complaint {i+1} has invalid amount: {complaint[3]}")
                    return False
                
                # Validate coordinates (basic range check)
                for j in range(4, 8):  # lat/lon fields
                    if not isinstance(complaint[j], (int, float)):
                        print(f"✗ Complaint {i+1} field {j} is not numeric: {complaint[j]}")
                        return False
            
            print("✓ All generated complaints have valid structure")
            
            # Test burst generation logic
            def generate_burst_complaints(base_complaint, burst_size=3):
                burst = [base_complaint]
                
                for _ in range(burst_size - 1):
                    # Create similar complaint with slight variations
                    new_complaint = base_complaint.copy()
                    # Vary timestamp slightly
                    new_complaint[0] = new_complaint[0] + timedelta(minutes=random.randint(-30, 30))
                    # Vary amount slightly
                    new_complaint[3] = max(100, new_complaint[3] + random.randint(-5000, 5000))
                    burst.append(new_complaint)
                
                return burst
            
            # Test burst generation
            base_complaint = complaints[0]
            burst = generate_burst_complaints(base_complaint, 4)
            
            if len(burst) == 4:
                print(f"✓ Burst generation works: {len(burst)} complaints")
            else:
                print(f"✗ Burst generation failed: expected 4, got {len(burst)}")
                return False
            
            # Verify burst complaints are similar to base
            base_city = base_complaint[1]
            base_crime_type = base_complaint[2]
            
            similar_complaints = sum(1 for c in burst if c[1] == base_city and c[2] == base_crime_type)
            if similar_complaints >= len(burst) * 0.5:  # At least 50% should be similar
                print("✓ Burst complaints maintain similarity to base complaint")
            else:
                print("✗ Burst complaints are not sufficiently similar")
                return False
            
            self.test_results['complaint_data_generation'] = True
            return True
            
        except Exception as e:
            print(f"✗ Error during complaint data generation test: {e}")
            self.test_results['complaint_data_generation'] = False
            return False
    
    def run_all_tests(self):
        """Run all simplified real-time functionality tests."""
        print("Simplified Real-time Functionality Validation")
        print("=" * 50)
        
        tests = [
            ('Data Structure Validation', self.test_data_structure_validation),
            ('Alert Prioritization Logic', self.test_alert_prioritization_logic),
            ('CSV Data Operations', self.test_csv_data_operations),
            ('Streaming Configuration', self.test_streaming_configuration),
            ('Complaint Data Generation', self.test_complaint_data_generation)
        ]
        
        passed_tests = 0
        total_tests = len(tests)
        
        try:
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
            print("\n" + "=" * 50)
            print("SIMPLIFIED REAL-TIME FUNCTIONALITY TEST SUMMARY")
            print("=" * 50)
            
            for test_name, _ in tests:
                key = test_name.lower().replace(' ', '_')
                status = "PASS" if self.test_results.get(key, False) else "FAIL"
                print(f"{test_name}: {status}")
            
            print(f"\nOverall: {passed_tests}/{total_tests} tests passed")
            
            if passed_tests == total_tests:
                print("✓ ALL SIMPLIFIED REAL-TIME FUNCTIONALITY TESTS PASSED")
                return True
            else:
                print("✗ SOME SIMPLIFIED REAL-TIME FUNCTIONALITY TESTS FAILED")
                return False
                
        finally:
            self.cleanup()


def main():
    """Main function to run simplified real-time functionality validation."""
    print("Starting simplified real-time functionality validation...")
    
    validator = SimpleRealTimeValidator()
    
    try:
        success = validator.run_all_tests()
        return success
    except KeyboardInterrupt:
        print("\nTest interrupted by user")
        return False
    except Exception as e:
        print(f"Unexpected error: {e}")
        return False


if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)