# Data Streaming Service

This document describes the data streaming service for the cybercrime fraud dashboard. The streaming service continuously generates realistic cybercrime complaint data to simulate real-time data ingestion.

## Overview

The data streaming service consists of several components:

- **DataStreamer**: Core streaming service that generates and appends complaint data
- **StreamingManager**: Management utilities for controlling the streaming service
- **Streaming API**: REST API endpoints for web-based control
- **CLI Tools**: Command-line interface for easy management

## Quick Start

### Using the CLI Tool

```bash
# Start streaming (thread mode - recommended for development)
python stream_control.py start

# Start streaming as separate process
python stream_control.py start --process

# Check status
python stream_control.py status

# View statistics
python stream_control.py stats

# Stop streaming
python stream_control.py stop

# Restart streaming
python stream_control.py restart
```

### Using the API

The streaming service provides REST API endpoints when integrated with the Flask app:

```bash
# Check streaming status
curl http://localhost:5000/api/streaming/status

# Start streaming
curl -X POST http://localhost:5000/api/streaming/start \
  -H "Content-Type: application/json" \
  -d '{"mode": "thread"}'

# Stop streaming
curl -X POST http://localhost:5000/api/streaming/stop

# Get statistics
curl http://localhost:5000/api/streaming/statistics
```

### Direct Python Usage

```python
from streaming_manager import StreamingManager

# Initialize manager
manager = StreamingManager()

# Start streaming
manager.start_streaming_thread()

# Check status
status = manager.get_status()
print(f"Running: {status['is_running']}")

# Stop streaming
manager.stop_streaming()
```

## Configuration

The streaming service uses a JSON configuration file (`streamer_config.json`) with the following options:

```json
{
  "target_csv_file": "data/cybercrime_complaints_complex.csv",
  "min_delay_seconds": 5,
  "max_delay_seconds": 12,
  "burst_probability": 0.1,
  "burst_size_min": 3,
  "burst_size_max": 5,
  "sophistication_chance": 0.08,
  "noise_chance": 0.15,
  "enable_logging": true,
  "log_level": "INFO",
  "max_file_size_mb": 100,
  "backup_old_files": true
}
```

### Configuration Options

- **target_csv_file**: Path to the CSV file where data will be appended
- **min_delay_seconds**: Minimum delay between data generation cycles
- **max_delay_seconds**: Maximum delay between data generation cycles
- **burst_probability**: Probability of generating burst complaints (0.0-1.0)
- **burst_size_min/max**: Size range for burst complaint generation
- **sophistication_chance**: Probability of sophisticated cross-city crimes
- **noise_chance**: Probability of generating noise/random data
- **max_file_size_mb**: Maximum file size before backup/rotation
- **backup_old_files**: Whether to backup files when they exceed size limit

### Updating Configuration

```bash
# Show current configuration
python stream_control.py config --show

# Update configuration values
python stream_control.py config --set min_delay_seconds=3 max_delay_seconds=8

# Validate configuration
python stream_control.py config --validate
```

## API Endpoints

When integrated with the Flask app, the following endpoints are available:

### Status and Monitoring

- `GET /api/streaming/status` - Get current streaming status
- `GET /api/streaming/statistics` - Get detailed statistics
- `GET /api/streaming/health` - Health check endpoint

### Control Operations

- `POST /api/streaming/start` - Start streaming service
- `POST /api/streaming/stop` - Stop streaming service
- `POST /api/streaming/restart` - Restart streaming service

### Configuration Management

- `GET /api/streaming/config` - Get current configuration
- `PUT /api/streaming/config` - Update configuration
- `POST /api/streaming/config/validate` - Validate configuration

## Data Generation

The streaming service generates realistic cybercrime complaint data with the following features:

### Temporal Patterns
- More UPI fraud during business hours (9 AM - 6 PM)
- Varied crime types based on time of day
- Recent timestamps (within last hour)

### Geographic Patterns
- Complaints originate from major Indian cities
- Withdrawal locations cluster around known hotspots
- Cross-city sophisticated crimes
- Geographic noise for realism

### Crime Types
- UPI Fraud (40% probability)
- Phishing (30% probability)
- Card Skimming (20% probability)
- Loan App Fraud (10% probability)

### Burst Patterns
- Occasional bursts of complaints from similar locations
- Configurable burst probability and size
- Simulates coordinated attack scenarios

## Monitoring and Logging

The streaming service provides comprehensive logging and monitoring:

### Log Levels
- INFO: General operational information
- WARNING: Non-critical issues
- ERROR: Error conditions that don't stop operation
- CRITICAL: Serious errors that may stop operation

### Status Information
- Running state (active/stopped)
- Uptime and start time
- Number of complaints generated
- Last error information
- Configuration details

### Statistics
- File size and record count
- Generation rate and patterns
- Error frequency
- Performance metrics

## Error Handling

The streaming service includes robust error handling:

### File Operations
- Automatic directory creation
- File size monitoring and rotation
- Backup creation for large files
- Graceful handling of file permission issues

### Data Generation
- Fallback to single complaints on burst errors
- Validation of generated data
- Recovery from temporary failures
- Continued operation despite individual errors

### Configuration
- Validation of all configuration parameters
- Fallback to default values
- Clear error messages for invalid settings
- Runtime configuration updates

## Integration with ML Pipeline

The streaming service integrates with the ML pipeline by:

1. **Data Format Compatibility**: Generates data in the same format as existing CSV files
2. **Real-time Updates**: New data is immediately available for ML model predictions
3. **Configurable Patterns**: Can simulate different attack scenarios for testing
4. **Quality Control**: Validates data integrity before writing

## Troubleshooting

### Common Issues

**Streaming won't start**
- Check configuration validation: `python stream_control.py config --validate`
- Verify target directory exists and is writable
- Check for port conflicts if using process mode

**High memory usage**
- Reduce burst size parameters
- Increase delay between generations
- Enable file rotation with smaller size limits

**Data not appearing in ML predictions**
- Verify target CSV file path matches ML model expectations
- Check file permissions and write access
- Ensure data format matches expected schema

**Performance issues**
- Increase minimum delay between generations
- Reduce burst probability
- Monitor system resources

### Debug Mode

Enable debug logging by updating configuration:

```bash
python stream_control.py config --set log_level=DEBUG enable_logging=true
```

### Manual Testing

Test individual components:

```python
# Test data generation
from data_streamer import DataStreamer
streamer = DataStreamer()
complaint = streamer.generate_single_complaint()
print(complaint)

# Test configuration
from streaming_manager import StreamingManager
manager = StreamingManager()
is_valid, errors = manager.validate_config()
print(f"Valid: {is_valid}, Errors: {errors}")
```

## Security Considerations

- Configuration files may contain sensitive paths
- Log files may contain system information
- API endpoints should be protected in production
- File permissions should be properly configured
- Process isolation recommended for production use

## Performance Tuning

For optimal performance:

1. **Thread Mode**: Use for development and testing
2. **Process Mode**: Use for production with proper monitoring
3. **Delay Configuration**: Balance realism with system load
4. **File Rotation**: Prevent excessive file sizes
5. **Logging Level**: Use INFO or WARNING in production

## Future Enhancements

Planned improvements:

- Database integration for better performance
- Real-time streaming protocols (WebSocket, SSE)
- Advanced pattern simulation
- Integration with external data sources
- Distributed streaming support
- Enhanced monitoring and alerting