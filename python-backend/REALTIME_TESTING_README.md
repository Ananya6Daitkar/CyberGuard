# Real-time Functionality Testing

This document describes the real-time functionality validation tests for the Python backend integration.

## Overview

The real-time functionality tests validate three key requirements:

1. **Hotspot Prediction Updates** (Requirement 1.2) - Test that hotspot predictions update with new data
2. **Alert Generation and Prioritization** (Requirement 2.1) - Verify alert generation and criticality scoring
3. **Data Streaming and Real-time Updates** (Requirement 3.1) - Validate data streaming functionality

## Test Files

- `test_realtime_functionality.py` - Main test suite
- `run_realtime_tests.py` - Test runner with various options
- `REALTIME_TESTING_README.md` - This documentation

## Prerequisites

### Required Python Packages

```bash
pip install flask flask-cors pandas numpy scikit-learn xgboost joblib requests
```

### Required Files

The tests expect the following files to be present:

- `app.py` - Main Flask application
- `data_streamer.py` - Data streaming service
- `data_utils.py` - Data utilities
- `models/` directory with ML model files
- `data/` directory with CSV files

## Running the Tests

### Option 1: Using the Test Runner (Recommended)

```bash
# Check dependencies
python run_realtime_tests.py --check-deps

# Quick validation (basic endpoint checks)
python run_realtime_tests.py --quick --start-server

# Full test suite with automatic server startup
python run_realtime_tests.py --start-server --verbose

# Run tests against existing server
python run_realtime_tests.py --url http://localhost:5000
```

### Option 2: Manual Server Management

```bash
# Terminal 1: Start the Flask server
python app.py

# Terminal 2: Run the tests
python test_realtime_functionality.py --url http://localhost:5000
```

### Option 3: Direct Test Execution

```bash
# Run tests with automatic server startup
python test_realtime_functionality.py --start-server
```

## Test Details

### 1. Hotspot Prediction Updates Test

**Purpose**: Validates that hotspot predictions work correctly and consistently.

**What it tests**:
- API endpoint accessibility (`/api/hotspots`)
- Response data structure validation
- Required fields: `id`, `lat`, `lng`, `risk`
- Data type and range validation
- Consistency across multiple requests
- Error handling for invalid parameters

**Success criteria**:
- Hotspots are returned with valid structure
- Latitude/longitude values are within valid ranges
- Risk scores are between 0 and 1
- Consistent results across multiple requests

### 2. Alert Generation and Prioritization Test

**Purpose**: Validates intelligent alert generation and proper prioritization.

**What it tests**:
- API endpoint accessibility (`/api/alerts`)
- Response data structure validation
- Required fields: `zone_id`, `human_readable_location`, `lat`, `lng`, `criticality_score`, `recent_complaints`
- Proper sorting by criticality score (descending)
- Parameter handling (`limit`, `lang`)
- Performance testing (response times)

**Success criteria**:
- Alerts are generated with valid structure
- Alerts are sorted by criticality score in descending order
- Criticality scores are between 0 and 100
- Location names are human-readable strings
- API responds within acceptable time limits

### 3. Data Streaming Functionality Test

**Purpose**: Validates data streaming service and related APIs.

**What it tests**:
- Streaming API endpoints (`/api/streaming/*`)
- Configuration management
- Status reporting
- Health checks
- DataStreamer class functionality
- CSV file generation and validation
- Error handling and recovery

**Success criteria**:
- All streaming endpoints are accessible
- Configuration is valid and manageable
- DataStreamer can generate realistic complaint data
- CSV files are created with proper structure
- Status reporting works correctly

### 4. Real-time Integration Test

**Purpose**: Validates end-to-end integration and performance.

**What it tests**:
- API response times across all endpoints
- Concurrent request handling
- Error handling for invalid endpoints
- Overall system stability
- Cross-endpoint consistency

**Success criteria**:
- All endpoints respond within acceptable time limits
- System handles concurrent requests properly
- Proper error responses for invalid requests
- No system crashes or hangs during testing

## Test Output

### Successful Test Run

```
Real-time Functionality Validation Test Suite
============================================================

=== Setting up test environment ===
Backed up cybercrime_complaints.csv
Backed up cybercrime_complaints_complex.csv
Created test CSV with 50 records
Test environment setup complete

Waiting for server at http://localhost:5000...
Server is ready

==================== Hotspot Prediction Updates ====================
Initial hotspots count: 5
✓ Hotspot data structure validation passed
✓ Hotspot prediction consistency check passed
Testing error handling...
✓ Server handles invalid parameters gracefully
✓ Hotspot prediction updates test PASSED

==================== Alert Generation & Prioritization ====================
Generated alerts count: 8
✓ Alert data structure validation passed
✓ Alert prioritization (sorting) validation passed
Testing alert parameters...
✓ Alert limit parameter works correctly
✓ Alert language parameter accepted
Testing alert generation performance...
Average response time: 2.34 seconds
✓ Alert generation performance acceptable
✓ Alert generation and prioritization test PASSED

==================== Data Streaming Functionality ====================
Streaming status response: {'success': True, 'data': {...}}
✓ Streaming status endpoint accessible
Streaming health: healthy
✓ Streaming health endpoint accessible
Streaming config loaded: 8 settings
✓ Streaming configuration accessible
✓ Streaming configuration is valid
Streaming statistics available: 6 metrics
✓ Streaming statistics accessible
Testing DataStreamer class directly...
✓ DataStreamer initialized successfully
✓ Single complaint generation works
✓ Burst complaint generation works: 3 complaints
✓ CSV writing functionality works
✓ CSV contains 1 records
✓ Status reporting works correctly
✓ Data streaming functionality test PASSED

==================== Real-time Integration ====================
Getting baseline metrics...
Baseline - Hotspots: 5, Alerts: 8
Testing API response times...
✓ Hotspots: 0.45s
✓ Alerts: 2.12s
✓ Streaming Status: 0.23s
✓ Health Check: 0.18s
✓ All endpoints respond within acceptable time
Testing concurrent request handling...
Concurrent requests: 5/5 successful
✓ Concurrent request handling works
Testing error handling...
✓ 404 error handling works
✓ Real-time integration test PASSED

============================================================
REAL-TIME FUNCTIONALITY TEST SUMMARY
============================================================
Hotspot Prediction Updates: PASS
Alert Generation & Prioritization: PASS
Data Streaming Functionality: PASS
Real-time Integration: PASS

Overall: 4/4 tests passed
✓ ALL REAL-TIME FUNCTIONALITY TESTS PASSED
```

### Failed Test Run

When tests fail, detailed error messages are provided:

```
✗ Hotspot prediction updates test FAILED
Error: Invalid hotspot ID type: <class 'str'>

✗ Alert generation and prioritization test FAILED
Error: Alerts are not properly sorted by criticality score
Criticality scores: [45, 67, 23, 89, 12]
```

## Troubleshooting

### Common Issues

1. **Server not starting**
   - Check if port 5000 is available
   - Verify all dependencies are installed
   - Check model files are present in `models/` directory

2. **Model loading failures**
   - Ensure all required model files exist
   - Check file permissions
   - Verify model file integrity

3. **Data loading issues**
   - Check CSV files exist in `data/` directory
   - Verify CSV file format and structure
   - Check file permissions

4. **Network timeouts**
   - Increase timeout values in test configuration
   - Check system performance and load
   - Verify no firewall blocking localhost connections

### Debug Mode

Run tests with verbose output for debugging:

```bash
python run_realtime_tests.py --start-server --verbose
```

### Manual Debugging

1. Start the Flask server manually:
   ```bash
   python app.py
   ```

2. Test individual endpoints:
   ```bash
   curl http://localhost:5000/api/hotspots
   curl http://localhost:5000/api/alerts
   curl http://localhost:5000/api/streaming/status
   ```

3. Check server logs for error messages

## Performance Expectations

- **Hotspot API**: < 5 seconds response time
- **Alerts API**: < 10 seconds response time
- **Streaming APIs**: < 2 seconds response time
- **Concurrent requests**: Should handle 5+ simultaneous requests

## Integration with CI/CD

The tests can be integrated into CI/CD pipelines:

```bash
# In your CI script
python run_realtime_tests.py --start-server --verbose
exit_code=$?
if [ $exit_code -ne 0 ]; then
    echo "Real-time functionality tests failed"
    exit 1
fi
```

## Test Coverage

The tests cover:

- ✅ API endpoint functionality
- ✅ Data structure validation
- ✅ Error handling
- ✅ Performance testing
- ✅ Concurrent request handling
- ✅ Configuration management
- ✅ Data streaming operations
- ✅ ML model integration
- ✅ CSV file operations

## Future Enhancements

Potential improvements to the test suite:

1. **Load testing** - Test with high request volumes
2. **Stress testing** - Test system limits and recovery
3. **Data validation** - More comprehensive CSV validation
4. **Mock testing** - Test with mock ML models
5. **Security testing** - Test for common vulnerabilities
6. **Performance profiling** - Detailed performance analysis