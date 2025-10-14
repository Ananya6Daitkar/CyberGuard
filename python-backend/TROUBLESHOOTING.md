# Python Backend Troubleshooting Guide

## Common Issues and Solutions

### 1. Application Startup Issues

#### Issue: "ModuleNotFoundError: No module named 'flask'"
**Symptoms:**
```
ModuleNotFoundError: No module named 'flask'
```

**Solutions:**
1. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

2. **Check virtual environment:**
   ```bash
   # Activate virtual environment
   source venv/bin/activate  # macOS/Linux
   venv\Scripts\activate     # Windows
   ```

3. **Verify Python version:**
   ```bash
   python --version  # Should be 3.8+
   ```

#### Issue: "FileNotFoundError: [Errno 2] No such file or directory"
**Symptoms:**
```
FileNotFoundError: [Errno 2] No such file or directory: 'models/withdrawal_predictor_xgb.joblib'
```

**Solutions:**
1. **Check file paths:**
   ```bash
   ls -la models/
   ls -la data/
   ```

2. **Create missing directories:**
   ```bash
   mkdir -p models data
   ```

3. **Verify environment variables:**
   ```bash
   echo $DATA_PATH
   echo $MODELS_PATH
   ```

4. **Copy required files:**
   ```bash
   # Copy model files to models/ directory
   # Copy CSV files to data/ directory
   ```

#### Issue: "Address already in use"
**Symptoms:**
```
OSError: [Errno 48] Address already in use
```

**Solutions:**
1. **Check running processes:**
   ```bash
   lsof -i :5000
   ```

2. **Kill existing process:**
   ```bash
   kill -9 <PID>
   ```

3. **Use different port:**
   ```bash
   export PORT=5001
   python app.py
   ```

### 2. ML Model Loading Issues

#### Issue: "ML models not loaded" in health check
**Symptoms:**
```json
{
  "ml_models_loaded": false,
  "components": {
    "ml_models": "failed"
  }
}
```

**Solutions:**
1. **Verify model files exist:**
   ```bash
   ls -la models/
   # Should contain:
   # - withdrawal_predictor_xgb.joblib
   # - hotspot_clusterer.joblib
   # - model_feature_columns.joblib
   # - label_encoder.joblib
   ```

2. **Check model file integrity:**
   ```bash
   python validate_models.py
   ```

3. **Test model loading:**
   ```bash
   python test_model_loading.py
   ```

4. **Check file permissions:**
   ```bash
   chmod 644 models/*.joblib
   ```

#### Issue: "ValueError: X has 15 features, but this StandardScaler is expecting 20 features"
**Symptoms:**
```
ValueError: X has 15 features, but this StandardScaler is expecting 20 features
```

**Solutions:**
1. **Verify data format:**
   ```bash
   python validate_data_files.py
   ```

2. **Check feature columns:**
   ```python
   import joblib
   columns = joblib.load('models/model_feature_columns.joblib')
   print(f"Expected columns: {len(columns)}")
   print(columns)
   ```

3. **Regenerate models if needed:**
   ```bash
   python create_mock_models.py
   ```

### 3. Data Loading Issues

#### Issue: "No data available for alert generation"
**Symptoms:**
```json
{
  "error": "No data available",
  "message": "Cannot generate alerts without complaint data"
}
```

**Solutions:**
1. **Check CSV files:**
   ```bash
   ls -la data/
   head -5 data/cybercrime_complaints.csv
   ```

2. **Verify CSV format:**
   ```bash
   python -c "
   import pandas as pd
   df = pd.read_csv('data/cybercrime_complaints.csv')
   print(f'Rows: {len(df)}')
   print(f'Columns: {list(df.columns)}')
   "
   ```

3. **Check timestamp format:**
   ```bash
   python -c "
   import pandas as pd
   df = pd.read_csv('data/cybercrime_complaints.csv')
   df['timestamp'] = pd.to_datetime(df['timestamp'])
   print('Timestamp parsing successful')
   "
   ```

#### Issue: "ParserError: Error tokenizing data"
**Symptoms:**
```
pandas.errors.ParserError: Error tokenizing data. C error: Expected 8 fields in line 10, saw 9
```

**Solutions:**
1. **Check CSV format:**
   ```bash
   # Look for malformed lines
   awk -F',' 'NF!=8 {print NR ": " $0}' data/cybercrime_complaints.csv
   ```

2. **Fix CSV encoding:**
   ```bash
   # Convert to UTF-8 if needed
   iconv -f ISO-8859-1 -t UTF-8 data/cybercrime_complaints.csv > data/fixed.csv
   ```

3. **Validate CSV structure:**
   ```python
   import csv
   with open('data/cybercrime_complaints.csv', 'r') as f:
       reader = csv.reader(f)
       for i, row in enumerate(reader):
           if len(row) != 8:
               print(f"Line {i+1}: Expected 8 columns, got {len(row)}")
   ```

### 4. API and CORS Issues

#### Issue: "CORS policy: No 'Access-Control-Allow-Origin' header"
**Symptoms:**
```
Access to fetch at 'http://localhost:5000/api/hotspots' from origin 'http://localhost:3000' 
has been blocked by CORS policy
```

**Solutions:**
1. **Check CORS configuration:**
   ```python
   # In app.py, verify CORS setup
   CORS(app, resources={
       r"/api/*": {
           "origins": ["http://localhost:3000"],
           "methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS"]
       }
   })
   ```

2. **Test CORS manually:**
   ```bash
   curl -H "Origin: http://localhost:3000" \
        -H "Access-Control-Request-Method: GET" \
        -X OPTIONS \
        http://localhost:5000/api/hotspots
   ```

3. **Check environment variables:**
   ```bash
   echo $FRONTEND_URL
   echo $CORS_ORIGINS
   ```

#### Issue: "404 Not Found" for API endpoints
**Symptoms:**
```json
{
  "error": "Endpoint not found",
  "message": "The requested endpoint /api/hotspot does not exist"
}
```

**Solutions:**
1. **Check endpoint spelling:**
   - Correct: `/api/hotspots`
   - Incorrect: `/api/hotspot`

2. **List available endpoints:**
   ```bash
   curl http://localhost:5000/
   ```

3. **Check Flask routes:**
   ```python
   # Add to app.py for debugging
   @app.route('/debug/routes')
   def list_routes():
       routes = []
       for rule in app.url_map.iter_rules():
           routes.append(str(rule))
       return jsonify(routes)
   ```

### 5. Performance Issues

#### Issue: Slow API response times
**Symptoms:**
- API requests taking >5 seconds
- High CPU usage
- Memory consumption growing

**Solutions:**
1. **Check data size:**
   ```bash
   wc -l data/*.csv
   du -h data/
   ```

2. **Monitor memory usage:**
   ```bash
   # While app is running
   ps aux | grep python
   top -p <PID>
   ```

3. **Optimize data loading:**
   ```python
   # Use chunked reading for large files
   df = pd.read_csv('data.csv', chunksize=1000)
   ```

4. **Add caching:**
   ```python
   from functools import lru_cache
   
   @lru_cache(maxsize=100)
   def expensive_calculation(data):
       # Cached expensive operations
       pass
   ```

#### Issue: High memory usage
**Symptoms:**
- Memory usage >2GB
- Out of memory errors
- System slowdown

**Solutions:**
1. **Optimize pandas operations:**
   ```python
   # Use specific dtypes
   df = pd.read_csv('data.csv', dtype={
       'amount_stolen': 'float32',
       'lat': 'float32',
       'lon': 'float32'
   })
   ```

2. **Clear unused variables:**
   ```python
   import gc
   del large_dataframe
   gc.collect()
   ```

3. **Use data sampling:**
   ```python
   # For development, use sample of data
   df_sample = df.sample(n=1000)
   ```

### 6. Email Notification Issues

#### Issue: "SMTPAuthenticationError: Username and Password not accepted"
**Symptoms:**
```
smtplib.SMTPAuthenticationError: (535, '5.7.8 Username and Password not accepted')
```

**Solutions:**
1. **Use App Password for Gmail:**
   - Enable 2FA on Gmail account
   - Generate App Password
   - Use App Password instead of regular password

2. **Check email configuration:**
   ```bash
   echo $EMAIL_USER
   echo $EMAIL_HOST
   echo $EMAIL_PORT
   ```

3. **Test email settings:**
   ```python
   import smtplib
   server = smtplib.SMTP('smtp.gmail.com', 587)
   server.starttls()
   server.login('your-email@gmail.com', 'app-password')
   print("Email authentication successful")
   ```

#### Issue: "SMTPConnectError: Connection refused"
**Symptoms:**
```
smtplib.SMTPConnectError: (61, 'Connection refused')
```

**Solutions:**
1. **Check network connectivity:**
   ```bash
   ping smtp.gmail.com
   telnet smtp.gmail.com 587
   ```

2. **Verify firewall settings:**
   ```bash
   # Check if port 587 is blocked
   nmap -p 587 smtp.gmail.com
   ```

3. **Try alternative ports:**
   ```python
   # Try port 465 for SSL
   EMAIL_PORT=465
   EMAIL_USE_TLS=false
   EMAIL_USE_SSL=true
   ```

### 7. Data Streaming Issues

#### Issue: Data streamer not generating data
**Symptoms:**
- No new entries in CSV files
- Streaming status shows "stopped"
- No streaming logs

**Solutions:**
1. **Check streaming status:**
   ```bash
   curl http://localhost:5000/api/streaming/status
   ```

2. **Start streaming manually:**
   ```bash
   python data_streamer.py
   ```

3. **Check file permissions:**
   ```bash
   ls -la data/
   chmod 664 data/*.csv
   ```

4. **Verify streaming configuration:**
   ```bash
   curl http://localhost:5000/api/streaming/config
   ```

### 8. Docker Issues

#### Issue: "docker: Error response from daemon: port is already allocated"
**Symptoms:**
```
docker: Error response from daemon: driver failed programming external connectivity 
on endpoint: port is already allocated
```

**Solutions:**
1. **Check running containers:**
   ```bash
   docker ps
   docker stop <container-id>
   ```

2. **Use different port:**
   ```bash
   docker run -p 5001:5000 python-backend
   ```

3. **Clean up containers:**
   ```bash
   docker container prune
   ```

#### Issue: "No such file or directory" in Docker container
**Symptoms:**
```
FileNotFoundError: [Errno 2] No such file or directory: '/app/models/model.joblib'
```

**Solutions:**
1. **Check volume mounts:**
   ```bash
   docker run -v $(pwd)/models:/app/models python-backend
   ```

2. **Verify Dockerfile COPY commands:**
   ```dockerfile
   COPY models/ /app/models/
   COPY data/ /app/data/
   ```

3. **Check file paths in container:**
   ```bash
   docker exec -it <container-id> ls -la /app/models/
   ```

### 9. Logging and Debugging

#### Enable Debug Logging
```bash
export LOG_LEVEL=DEBUG
python app.py
```

#### Check Application Logs
```bash
# View real-time logs
tail -f logs/app.log

# Search for errors
grep -i error logs/app.log

# Check specific component
grep -i "model" logs/app.log
```

#### Debug API Requests
```bash
# Test with verbose curl
curl -v http://localhost:5000/api/health

# Check response headers
curl -I http://localhost:5000/api/hotspots
```

### 10. Environment-Specific Issues

#### Development Environment
```bash
# Common development setup
export FLASK_ENV=development
export FLASK_DEBUG=1
export LOG_LEVEL=DEBUG
```

#### Production Environment
```bash
# Production configuration
export FLASK_ENV=production
export FLASK_DEBUG=0
export LOG_LEVEL=WARNING
```

#### Testing Environment
```bash
# Testing setup
export FLASK_ENV=testing
export LOG_LEVEL=INFO
python -m pytest tests/
```

## Diagnostic Commands

### Quick Health Check
```bash
#!/bin/bash
echo "=== Python Backend Diagnostics ==="
echo "1. Python version:"
python --version

echo "2. Required packages:"
pip list | grep -E "(flask|pandas|numpy|scikit-learn|xgboost)"

echo "3. File structure:"
ls -la models/ data/

echo "4. Server status:"
curl -s http://localhost:5000/api/health | python -m json.tool

echo "5. Model loading test:"
python -c "
import joblib
try:
    model = joblib.load('models/withdrawal_predictor_xgb.joblib')
    print('✓ Model loading successful')
except Exception as e:
    print(f'✗ Model loading failed: {e}')
"
```

### Performance Monitoring
```bash
# Monitor API response times
time curl http://localhost:5000/api/hotspots

# Check memory usage
ps aux | grep python | awk '{print $4, $11}'

# Monitor file sizes
du -h data/ models/
```

## Getting Help

### Log Analysis
1. **Check application logs** for error messages
2. **Enable debug logging** for detailed information
3. **Use health check endpoints** to verify component status

### Community Resources
1. **Flask Documentation**: https://flask.palletsprojects.com/
2. **Pandas Documentation**: https://pandas.pydata.org/docs/
3. **Scikit-learn Documentation**: https://scikit-learn.org/stable/

### Reporting Issues
When reporting issues, include:
1. **Error messages** (full stack trace)
2. **Environment details** (OS, Python version)
3. **Configuration** (environment variables)
4. **Steps to reproduce** the issue
5. **Expected vs actual behavior**

## Prevention Tips

### Regular Maintenance
1. **Update dependencies** regularly
2. **Monitor disk space** for data and logs
3. **Backup model files** and configuration
4. **Test API endpoints** after changes
5. **Monitor application performance**

### Best Practices
1. **Use virtual environments** for isolation
2. **Set up proper logging** for debugging
3. **Implement health checks** for monitoring
4. **Use environment variables** for configuration
5. **Test changes** in development first