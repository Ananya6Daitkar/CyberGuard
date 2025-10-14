# Implementation Plan

- [x] 1. Set up Python backend project structure
  - Create python-backend directory with proper organization
  - Move app.py and data_streamer.py to the new directory structure
  - Create requirements.txt with all necessary Python dependencies
  - Set up proper directory structure for models and data
  - _Requirements: 4.1, 4.2_

- [x] 2. Integrate CSV data files into project
  - [x] 2.1 Move CSV files to data directory
    - Copy cybercrime_complaints.csv and cybercrime_complaints_complex.csv to data folder
    - Update file paths in Python code to reference correct locations
    - Validate CSV file structure and data integrity
    - _Requirements: 5.1, 5.2_

  - [x] 2.2 Create data validation and loading utilities
    - Implement CSV data validation functions
    - Add error handling for missing or corrupted data files
    - Create data loading utilities with proper error messages
    - _Requirements: 5.3, 5.4_

- [x] 3. Integrate ML model files into project
  - [x] 3.1 Move ML model artifacts to models directory
    - Copy hotspot_clusterer.joblib, label_encoder.joblib, and model_feature_columns.joblib to models folder
    - Create models directory if it doesn't exist
    - Validate model file integrity and compatibility
    - _Requirements: 4.1, 4.3_

  - [x] 3.2 Create model validation and loading utilities
    - Implement model file validation functions
    - Add error handling for missing or corrupted model files
    - Create model loading utilities with proper error messages and fallbacks
    - Test model compatibility with current data format
    - _Requirements: 4.3, 4.4_

  - [x] 3.3 Add missing withdrawal_predictor_xgb.joblib model
    - Locate or create the main XGBoost prediction model file
    - Ensure all required model artifacts are present for full ML pipeline
    - Validate model ensemble works correctly together
    - _Requirements: 1.1, 1.2, 4.1_

- [x] 4. Update Python backend for project integration
  - [x] 4.1 Fix file path references in app.py
    - Update CSV file paths to use relative paths from project root
    - Update model file paths to use proper directory structure
    - Add environment-based configuration for file paths
    - _Requirements: 4.3, 5.1_

  - [x] 4.2 Enhance error handling and logging
    - Improve model loading error messages
    - Add comprehensive logging for debugging
    - Implement graceful degradation when models are missing
    - _Requirements: 4.3, 4.4_

  - [x] 4.3 Configure CORS for frontend integration
    - Update CORS settings to work with existing frontend
    - Test cross-origin requests from the dashboard
    - Ensure proper headers are set for all API endpoints
    - _Requirements: 4.2, 4.4_

- [-] 5. Create mock ML model artifacts for development
  - [x] 5.1 Generate placeholder model files
    - Create mock joblib files for development testing
    - Implement basic prediction logic that works without trained models
    - Add model validation and loading verification
    - _Requirements: 4.1, 4.3_

  - [ ]* 5.2 Create model training utilities
    - Add utilities to generate proper ML models from CSV data
    - Implement basic clustering and prediction model training
    - Create model evaluation and validation functions
    - _Requirements: 1.1, 1.2_

- [x] 6. Update frontend to consume Python backend APIs
  - [x] 6.1 Create API client for Python backend
    - Add API client functions for hotspots endpoint
    - Add API client functions for alerts endpoint
    - Implement proper error handling for API calls
    - _Requirements: 1.1, 2.1_

  - [x] 6.2 Integrate hotspot predictions into map component
    - Replace mock hotspot data with real API calls
    - Update map markers to show ML-predicted hotspots
    - Add risk score visualization and color coding
    - Implement real-time hotspot updates
    - _Requirements: 1.1, 1.3, 1.4_

  - [x] 6.3 Implement intelligent alerts system
    - Create alerts component that consumes Python backend
    - Display alerts with criticality scores and location names
    - Implement alert sorting and filtering functionality
    - Add visual indicators for high-priority alerts
    - _Requirements: 2.1, 2.2, 2.3_

- [x] 7. Set up data streaming integration
  - [x] 7.1 Configure data streamer service
    - Update data_streamer.py to work with project file structure
    - Add configuration options for streaming intervals
    - Implement proper error handling and logging
    - _Requirements: 3.1, 3.2, 3.4_

  - [x] 7.2 Create data streaming management utilities
    - Add start/stop controls for data streaming
    - Implement streaming status monitoring
    - Create utilities to manage streaming configuration
    - _Requirements: 3.2, 3.3_

- [x] 8. Update Docker configuration
  - [x] 8.1 Add Python backend to Docker setup
    - Create Dockerfile for Python backend service
    - Update docker-compose.yml to include Python service
    - Configure proper networking between services
    - Set up volume mounts for data and model files
    - _Requirements: 4.1, 4.2_

  - [x] 8.2 Configure environment variables
    - Set up environment variables for email configuration
    - Add configuration for file paths and service URLs
    - Implement proper secrets management
    - _Requirements: 4.3, 2.4_

- [-] 9. Implement case management API integration
  - [x] 9.1 Connect LEO case endpoints to frontend
    - Create API client functions for case management
    - Implement case listing and detail views
    - Add case update functionality
    - _Requirements: 6.1, 6.2, 6.3_

  - [ ]* 9.2 Add comprehensive case management features
    - Implement full CRUD operations for cases
    - Add case status tracking and workflow management
    - Create case assignment and notification systems
    - _Requirements: 6.1, 6.2, 6.3, 6.4_

- [-] 10. Testing and validation
  - [ ]* 10.1 Create unit tests for Python backend
    - Write tests for API endpoints
    - Test ML model integration and error handling
    - Validate data processing and transformation logic
    - _Requirements: 1.1, 2.1, 3.1, 4.1_

  - [ ]* 10.2 Create integration tests
    - Test frontend-to-Python backend communication
    - Validate end-to-end data flow from CSV to UI
    - Test error scenarios and graceful degradation
    - _Requirements: 4.2, 4.4, 5.3_

  - [x] 10.3 Validate real-time functionality
    - Test hotspot prediction updates with new data
    - Verify alert generation and prioritization
    - Validate data streaming and real-time updates
    - _Requirements: 1.2, 2.1, 3.1_

- [x] 11. Documentation and deployment preparation
  - [x] 11.1 Update project documentation
    - Document Python backend API endpoints
    - Add setup and installation instructions
    - Create troubleshooting guide for common issues
    - _Requirements: 4.1, 4.3_

  - [x] 11.2 Prepare production deployment configuration
    - Configure production environment variables
    - Set up proper logging and monitoring
    - Implement health checks for Python backend
    - _Requirements: 4.2, 4.4_