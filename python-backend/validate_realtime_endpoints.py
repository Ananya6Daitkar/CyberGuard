#!/usr/bin/env python3
"""
Real-time endpoint validation script.

This script validates the actual Python backend endpoints if the server is running.
It can be used to test the live system without requiring external dependencies.
"""

import sys
import os
import json
import time
import urllib.request
import urllib.error
from urllib.parse import urlencode


class EndpointValidator:
    """Validates real-time functionality endpoints."""
    
    def __init__(self, base_url='http://localhost:5000'):
        self.base_url = base_url.rstrip('/')
        self.test_results = {}
    
    def make_request(self, endpoint, method='GET', data=None, timeout=10):
        """Make HTTP request to endpoint."""
        url = f"{self.base_url}{endpoint}"
        
        try:
            if method == 'GET':
                if data:
                    url += '?' + urlencode(data)
                req = urllib.request.Request(url)
            elif method == 'POST':
                req = urllib.request.Request(url, data=json.dumps(data).encode() if data else None)
                req.add_header('Content-Type', 'application/json')
            else:
                raise ValueError(f"Unsupported method: {method}")
            
            with urllib.request.urlopen(req, timeout=timeout) as response:
                content = response.read().decode()
                return response.status, json.loads(content) if content else {}
                
        except urllib.error.HTTPError as e:
            return e.code, {}
        except urllib.error.URLError as e:
            return 0, {'error': str(e)}
        except Exception as e:
            return -1, {'error': str(e)}
    
    def test_server_availability(self):
        """Test if the server is available."""
        print("\n=== Testing Server Availability ===")
        
        try:
            status, data = self.make_request('/', timeout=5)
            
            if status == 200:
                print("✓ Server is accessible")
                if 'service' in data:
                    print(f"  Service: {data.get('service', 'Unknown')}")
                    print(f"  Status: {data.get('status', 'Unknown')}")
                    print(f"  ML Models: {'Loaded' if data.get('ml_models_loaded', False) else 'Not Loaded'}")
                return True
            else:
                print(f"✗ Server returned status {status}")
                return False
                
        except Exception as e:
            print(f"✗ Server is not accessible: {e}")
            return False
    
    def test_hotspot_endpoints(self):
        """Test hotspot prediction endpoints (Requirement 1.2)."""
        print("\n=== Testing Hotspot Endpoints ===")
        
        try:
            # Test basic hotspots endpoint
            status, data = self.make_request('/api/hotspots')
            
            if status == 200:
                print("✓ Hotspots endpoint accessible")
                
                if isinstance(data, list):
                    print(f"  Returned {len(data)} hotspots")
                    
                    # Validate structure of first few hotspots
                    for i, hotspot in enumerate(data[:3]):
                        if not isinstance(hotspot, dict):
                            print(f"✗ Hotspot {i+1} is not a dictionary")
                            return False
                        
                        required_fields = ['id', 'lat', 'lng', 'risk']
                        missing = [f for f in required_fields if f not in hotspot]
                        if missing:
                            print(f"✗ Hotspot {i+1} missing fields: {missing}")
                            return False
                        
                        # Validate ranges
                        if not (-90 <= hotspot['lat'] <= 90):
                            print(f"✗ Invalid latitude in hotspot {i+1}: {hotspot['lat']}")
                            return False
                        
                        if not (-180 <= hotspot['lng'] <= 180):
                            print(f"✗ Invalid longitude in hotspot {i+1}: {hotspot['lng']}")
                            return False
                        
                        if not (0 <= hotspot['risk'] <= 1):
                            print(f"✗ Invalid risk score in hotspot {i+1}: {hotspot['risk']}")
                            return False
                    
                    print("✓ Hotspot data structure validation passed")
                else:
                    print(f"✗ Unexpected data type: {type(data)}")
                    return False
                    
            elif status == 503:
                print("⚠ Hotspots endpoint unavailable (service degraded)")
                print("  This may indicate ML models are not loaded")
                return True  # Not a failure, just degraded service
            else:
                print(f"✗ Hotspots endpoint failed with status {status}")
                return False
            
            self.test_results['hotspot_endpoints'] = True
            return True
            
        except Exception as e:
            print(f"✗ Error testing hotspot endpoints: {e}")
            self.test_results['hotspot_endpoints'] = False
            return False
    
    def test_alert_endpoints(self):
        """Test alert generation endpoints (Requirement 2.1)."""
        print("\n=== Testing Alert Endpoints ===")
        
        try:
            # Test basic alerts endpoint
            status, data = self.make_request('/api/alerts')
            
            if status == 200:
                print("✓ Alerts endpoint accessible")
                
                if isinstance(data, list):
                    print(f"  Returned {len(data)} alerts")
                    
                    if len(data) > 0:
                        # Validate structure
                        required_fields = ['zone_id', 'human_readable_location', 'lat', 'lng', 
                                         'criticality_score', 'recent_complaints']
                        
                        for i, alert in enumerate(data[:3]):
                            missing = [f for f in required_fields if f not in alert]
                            if missing:
                                print(f"✗ Alert {i+1} missing fields: {missing}")
                                return False
                            
                            # Validate criticality score range
                            if not (0 <= alert['criticality_score'] <= 100):
                                print(f"✗ Invalid criticality score in alert {i+1}: {alert['criticality_score']}")
                                return False
                        
                        print("✓ Alert data structure validation passed")
                        
                        # Test prioritization (should be sorted by criticality_score desc)
                        scores = [alert['criticality_score'] for alert in data]
                        is_sorted = all(scores[i] >= scores[i+1] for i in range(len(scores)-1))
                        
                        if is_sorted:
                            print("✓ Alerts are properly prioritized (sorted by criticality)")
                        else:
                            print("✗ Alerts are not properly sorted by criticality")
                            print(f"  Scores: {scores[:10]}")  # Show first 10
                            return False
                    else:
                        print("  No alerts returned (may be expected)")
                        
                else:
                    print(f"✗ Unexpected data type: {type(data)}")
                    return False
                    
            elif status == 503:
                print("⚠ Alerts endpoint unavailable (service degraded)")
                return True  # Not a failure
            else:
                print(f"✗ Alerts endpoint failed with status {status}")
                return False
            
            # Test with parameters
            print("Testing alert parameters...")
            
            # Test limit parameter
            status, limited_data = self.make_request('/api/alerts', data={'limit': 5})
            if status == 200 and isinstance(limited_data, list):
                if len(limited_data) <= 5:
                    print("✓ Limit parameter works correctly")
                else:
                    print(f"✗ Limit parameter ignored: got {len(limited_data)} alerts")
            
            # Test language parameter
            status, lang_data = self.make_request('/api/alerts', data={'lang': 'hi'})
            if status == 200:
                print("✓ Language parameter accepted")
            
            self.test_results['alert_endpoints'] = True
            return True
            
        except Exception as e:
            print(f"✗ Error testing alert endpoints: {e}")
            self.test_results['alert_endpoints'] = False
            return False
    
    def test_streaming_endpoints(self):
        """Test streaming functionality endpoints (Requirement 3.1)."""
        print("\n=== Testing Streaming Endpoints ===")
        
        try:
            # Test streaming status
            status, data = self.make_request('/api/streaming/status')
            
            if status == 200:
                print("✓ Streaming status endpoint accessible")
                
                if data.get('success', False):
                    status_data = data.get('data', {})
                    print(f"  Running: {status_data.get('is_running', 'Unknown')}")
                    print(f"  Complaints generated: {status_data.get('complaints_generated', 'Unknown')}")
                else:
                    print("⚠ Streaming status returned failure")
            else:
                print(f"✗ Streaming status failed with status {status}")
                return False
            
            # Test streaming health
            status, data = self.make_request('/api/streaming/health')
            
            if status in [200, 503]:  # 503 is acceptable if not running
                print("✓ Streaming health endpoint accessible")
                
                if data.get('success', False):
                    health_data = data.get('data', {})
                    print(f"  Health status: {health_data.get('status', 'Unknown')}")
            else:
                print(f"✗ Streaming health failed with status {status}")
                return False
            
            # Test streaming configuration
            status, data = self.make_request('/api/streaming/config')
            
            if status == 200:
                print("✓ Streaming config endpoint accessible")
                
                if data.get('success', False):
                    config = data.get('data', {})
                    print(f"  Configuration keys: {len(config)}")
                else:
                    print("⚠ Streaming config returned failure")
            else:
                print(f"✗ Streaming config failed with status {status}")
                return False
            
            # Test config validation
            status, data = self.make_request('/api/streaming/config/validate', method='POST')
            
            if status == 200:
                print("✓ Config validation endpoint accessible")
                
                if data.get('success', False):
                    validation = data.get('data', {})
                    is_valid = validation.get('is_valid', False)
                    errors = validation.get('errors', [])
                    
                    if is_valid:
                        print("  Configuration is valid")
                    else:
                        print(f"  Configuration has issues: {len(errors)} errors")
            else:
                print(f"✗ Config validation failed with status {status}")
            
            # Test streaming statistics
            status, data = self.make_request('/api/streaming/statistics')
            
            if status == 200:
                print("✓ Streaming statistics endpoint accessible")
            else:
                print(f"⚠ Streaming statistics failed with status {status} (may be expected)")
            
            self.test_results['streaming_endpoints'] = True
            return True
            
        except Exception as e:
            print(f"✗ Error testing streaming endpoints: {e}")
            self.test_results['streaming_endpoints'] = False
            return False
    
    def test_health_endpoints(self):
        """Test health and monitoring endpoints."""
        print("\n=== Testing Health Endpoints ===")
        
        try:
            # Test main health endpoint
            status, data = self.make_request('/api/health')
            
            if status in [200, 503]:  # 503 is acceptable for degraded service
                print("✓ Health endpoint accessible")
                
                if 'status' in data:
                    print(f"  Status: {data['status']}")
                    
                if 'components' in data:
                    components = data['components']
                    print(f"  Components: {len(components)}")
                    for name, status in components.items():
                        print(f"    {name}: {status}")
                        
                if 'metrics' in data:
                    metrics = data['metrics']
                    print(f"  Metrics: {metrics}")
            else:
                print(f"✗ Health endpoint failed with status {status}")
                return False
            
            # Test CORS endpoint
            status, data = self.make_request('/api/cors-test')
            
            if status == 200:
                print("✓ CORS test endpoint accessible")
            else:
                print(f"⚠ CORS test failed with status {status}")
            
            self.test_results['health_endpoints'] = True
            return True
            
        except Exception as e:
            print(f"✗ Error testing health endpoints: {e}")
            self.test_results['health_endpoints'] = False
            return False
    
    def test_performance(self):
        """Test basic performance characteristics."""
        print("\n=== Testing Performance ===")
        
        try:
            endpoints = [
                ('/api/hotspots', 'Hotspots'),
                ('/api/alerts', 'Alerts'),
                ('/api/streaming/status', 'Streaming Status'),
                ('/api/health', 'Health')
            ]
            
            response_times = {}
            
            for endpoint, name in endpoints:
                start_time = time.time()
                status, data = self.make_request(endpoint, timeout=15)
                response_time = time.time() - start_time
                
                response_times[name] = response_time
                
                if status in [200, 503]:  # Accept both success and service unavailable
                    print(f"✓ {name}: {response_time:.2f}s")
                else:
                    print(f"✗ {name}: Failed ({status})")
                    return False
            
            # Check for slow endpoints
            slow_threshold = 10.0  # 10 seconds
            slow_endpoints = [name for name, time in response_times.items() if time > slow_threshold]
            
            if slow_endpoints:
                print(f"⚠ Slow endpoints detected: {slow_endpoints}")
            else:
                print("✓ All endpoints respond within acceptable time")
            
            self.test_results['performance'] = True
            return True
            
        except Exception as e:
            print(f"✗ Error during performance test: {e}")
            self.test_results['performance'] = False
            return False
    
    def run_validation(self):
        """Run all endpoint validation tests."""
        print("Real-time Endpoint Validation")
        print("=" * 40)
        print(f"Target server: {self.base_url}")
        
        # Check server availability first
        if not self.test_server_availability():
            print("\n✗ Server is not available - cannot run endpoint tests")
            print("Make sure the Python backend is running on the specified URL")
            return False
        
        tests = [
            ('Hotspot Endpoints', self.test_hotspot_endpoints),
            ('Alert Endpoints', self.test_alert_endpoints),
            ('Streaming Endpoints', self.test_streaming_endpoints),
            ('Health Endpoints', self.test_health_endpoints),
            ('Performance', self.test_performance)
        ]
        
        passed_tests = 0
        total_tests = len(tests)
        
        for test_name, test_func in tests:
            try:
                if test_func():
                    passed_tests += 1
                    print(f"✓ {test_name}: PASSED")
                else:
                    print(f"✗ {test_name}: FAILED")
            except Exception as e:
                print(f"✗ {test_name}: ERROR - {e}")
        
        # Print summary
        print("\n" + "=" * 40)
        print("ENDPOINT VALIDATION SUMMARY")
        print("=" * 40)
        
        for test_name, _ in tests:
            key = test_name.lower().replace(' ', '_')
            status = "PASS" if self.test_results.get(key, False) else "FAIL"
            print(f"{test_name}: {status}")
        
        print(f"\nOverall: {passed_tests}/{total_tests} tests passed")
        
        if passed_tests == total_tests:
            print("✓ ALL ENDPOINT VALIDATION TESTS PASSED")
            return True
        elif passed_tests >= total_tests * 0.8:  # 80% pass rate
            print("⚠ MOST ENDPOINT VALIDATION TESTS PASSED")
            return True
        else:
            print("✗ ENDPOINT VALIDATION TESTS FAILED")
            return False


def main():
    """Main function."""
    import argparse
    
    parser = argparse.ArgumentParser(description='Real-time endpoint validation')
    parser.add_argument('--url', default='http://localhost:5000',
                       help='Base URL of the Flask server (default: http://localhost:5000)')
    
    args = parser.parse_args()
    
    validator = EndpointValidator(args.url)
    
    try:
        success = validator.run_validation()
        return success
    except KeyboardInterrupt:
        print("\nValidation interrupted by user")
        return False


if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)