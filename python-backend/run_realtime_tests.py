#!/usr/bin/env python3
"""
Test runner for real-time functionality validation.

This script provides an easy way to run real-time functionality tests
with different configurations and options.
"""

import sys
import os
import subprocess
import time
import signal
import argparse
from pathlib import Path


def check_dependencies():
    """Check if required dependencies are available."""
    print("Checking dependencies...")
    
    required_modules = ['flask', 'pandas', 'numpy', 'requests', 'joblib']
    missing_modules = []
    
    for module in required_modules:
        try:
            __import__(module)
            print(f"✓ {module}")
        except ImportError:
            missing_modules.append(module)
            print(f"✗ {module}")
    
    if missing_modules:
        print(f"\nMissing required modules: {missing_modules}")
        print("Please install them using: pip install " + " ".join(missing_modules))
        return False
    
    print("All dependencies are available")
    return True


def check_server_status(url="http://localhost:5000", timeout=5):
    """Check if the Flask server is running."""
    try:
        import requests
        response = requests.get(url, timeout=timeout)
        return response.status_code == 200
    except:
        return False


def start_flask_server(background=True):
    """Start the Flask server."""
    print("Starting Flask server...")
    
    app_path = Path(__file__).parent / 'app.py'
    if not app_path.exists():
        print(f"Error: app.py not found at {app_path}")
        return None
    
    if background:
        process = subprocess.Popen(
            [sys.executable, str(app_path)],
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            cwd=str(app_path.parent)
        )
        
        # Wait for server to start
        print("Waiting for server to start...")
        for i in range(30):  # Wait up to 30 seconds
            if check_server_status():
                print("✓ Flask server is running")
                return process
            time.sleep(1)
        
        print("✗ Flask server failed to start within timeout")
        process.terminate()
        return None
    else:
        # Run in foreground
        subprocess.run([sys.executable, str(app_path)], cwd=str(app_path.parent))
        return None


def run_tests(server_url="http://localhost:5000", verbose=False):
    """Run the real-time functionality tests."""
    print(f"Running real-time functionality tests against {server_url}")
    
    test_script = Path(__file__).parent / 'test_realtime_functionality.py'
    if not test_script.exists():
        print(f"Error: Test script not found at {test_script}")
        return False
    
    cmd = [sys.executable, str(test_script), '--url', server_url]
    
    if verbose:
        print(f"Running command: {' '.join(cmd)}")
    
    try:
        result = subprocess.run(cmd, cwd=str(test_script.parent))
        return result.returncode == 0
    except KeyboardInterrupt:
        print("\nTests interrupted by user")
        return False
    except Exception as e:
        print(f"Error running tests: {e}")
        return False


def run_quick_validation():
    """Run a quick validation of the system."""
    print("Running quick validation...")
    
    # Check if server is running
    if not check_server_status():
        print("✗ Flask server is not running")
        return False
    
    print("✓ Flask server is accessible")
    
    # Test basic endpoints
    try:
        import requests
        
        endpoints = [
            ('/', 'Health check'),
            ('/api/health', 'API health'),
            ('/api/hotspots', 'Hotspots'),
            ('/api/alerts', 'Alerts'),
            ('/api/streaming/status', 'Streaming status')
        ]
        
        for endpoint, name in endpoints:
            try:
                response = requests.get(f"http://localhost:5000{endpoint}", timeout=10)
                if response.status_code == 200:
                    print(f"✓ {name}")
                elif response.status_code == 503:
                    print(f"⚠ {name} (service unavailable - may be expected)")
                else:
                    print(f"✗ {name} ({response.status_code})")
            except Exception as e:
                print(f"✗ {name} (error: {e})")
        
        return True
        
    except ImportError:
        print("✗ requests module not available for quick validation")
        return False


def main():
    """Main function."""
    parser = argparse.ArgumentParser(description='Real-time functionality test runner')
    parser.add_argument('--url', default='http://localhost:5000',
                       help='Flask server URL (default: http://localhost:5000)')
    parser.add_argument('--start-server', action='store_true',
                       help='Start Flask server automatically')
    parser.add_argument('--quick', action='store_true',
                       help='Run quick validation only')
    parser.add_argument('--check-deps', action='store_true',
                       help='Check dependencies only')
    parser.add_argument('--verbose', action='store_true',
                       help='Verbose output')
    
    args = parser.parse_args()
    
    print("Real-time Functionality Test Runner")
    print("=" * 40)
    
    # Check dependencies if requested
    if args.check_deps:
        return check_dependencies()
    
    # Check dependencies first
    if not check_dependencies():
        return False
    
    flask_process = None
    try:
        # Start server if requested
        if args.start_server:
            flask_process = start_flask_server()
            if not flask_process:
                print("Failed to start Flask server")
                return False
        
        # Check if server is running
        if not check_server_status(args.url):
            print(f"Flask server is not accessible at {args.url}")
            if not args.start_server:
                print("Try using --start-server to start the server automatically")
            return False
        
        # Run quick validation or full tests
        if args.quick:
            success = run_quick_validation()
        else:
            success = run_tests(args.url, args.verbose)
        
        return success
        
    except KeyboardInterrupt:
        print("\nOperation interrupted by user")
        return False
    finally:
        if flask_process:
            print("Stopping Flask server...")
            flask_process.terminate()
            try:
                flask_process.wait(timeout=5)
            except subprocess.TimeoutExpired:
                flask_process.kill()


if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)