# Cyber Fraud Dashboard - Predictive Analytics Platform

A comprehensive cyber fraud detection and prevention dashboard powered by machine learning and real-time analytics. This platform helps law enforcement agencies and security analysts identify cybercrime hotspots, generate intelligent alerts, and manage investigation cases.

## 🚀 Features

- **ML-Powered Hotspot Prediction**: Real-time cybercrime hotspot detection using machine learning algorithms
- **Intelligent Alert System**: Automated alert generation with criticality scoring and location mapping
- **Interactive Dashboard**: Real-time visualization of fraud patterns, trends, and geographic hotspots
- **Case Management**: Law enforcement case tracking and investigation management tools
- **Data Streaming**: Continuous processing of cybercrime complaint data with real-time updates
- **Predictive Analytics**: Advanced ML models for fraud pattern recognition and risk assessment
- **Responsive Design**: Works seamlessly on desktop and mobile devices for field operations

## 🛠 Tech Stack

### Frontend
- **Next.js 14** - React framework with App Router
- **TypeScript** - Type safety and better developer experience
- **Tailwind CSS** - Utility-first CSS framework
- **Leaflet** - Interactive maps for hotspot visualization
- **Chart.js** - Data visualization and analytics charts
- **React Query** - Data fetching and state management

### Backend Services
- **Node.js + Express** - Primary backend API server
- **Python Flask** - ML-powered predictive analytics service
- **TypeScript** - Type safety across the stack
- **JWT** - Authentication and authorization

### Machine Learning & Analytics
- **Python Flask** - ML model serving and prediction API
- **XGBoost** - Gradient boosting for fraud prediction
- **Scikit-learn** - Clustering and feature engineering
- **Pandas** - Data processing and analysis
- **NumPy** - Numerical computations

### Data & Storage
- **CSV Data Files** - Cybercrime complaint datasets
- **Joblib** - ML model serialization and storage
- **Real-time Data Streaming** - Continuous data processing

## 🏗 Project Structure

```
cyber-fraud-dashboard/
├── frontend/                 # Next.js frontend application
│   ├── src/
│   │   ├── app/             # App Router pages and API routes
│   │   ├── components/      # Reusable UI components
│   │   ├── lib/            # Utility functions and API clients
│   │   ├── hooks/          # Custom React hooks
│   │   └── types/          # TypeScript type definitions
│   └── public/             # Static assets
├── backend/                 # Express.js backend API
│   ├── src/
│   │   └── index.ts        # Main server file
│   └── package.json        # Node.js dependencies
├── python-backend/          # Python ML analytics service
│   ├── app.py              # Flask application
│   ├── data_streamer.py    # Real-time data generation
│   ├── streaming_api.py    # Streaming endpoints
│   ├── data_utils.py       # Data processing utilities
│   ├── models/             # ML model artifacts
│   └── requirements.txt    # Python dependencies
├── data/                   # Shared data files
│   ├── cybercrime_complaints.csv
│   └── cybercrime_complaints_complex.csv
└── docker-compose.yml      # Multi-service development setup
```

## 🚦 Getting Started

### Prerequisites
- Node.js 18+ and npm 9+
- Docker and Docker Compose (for database services)
- Git

### Development Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd cyber-fraud-dashboard
   ```

2. **Install Node.js dependencies**
   ```bash
   npm install
   ```

3. **Set up Python backend**
   ```bash
   cd python-backend
   
   # Create virtual environment
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   
   # Install Python dependencies
   pip install -r requirements.txt
   
   # Create required directories
   mkdir -p models data
   ```

4. **Set up environment variables**
   ```bash
   # Frontend
   cp frontend/.env.local.example frontend/.env.local
   
   # Python Backend
   cp python-backend/.env.example python-backend/.env
   ```

5. **Add required data and model files**
   ```bash
   # Copy CSV data files to data/ directory
   # Copy ML model files to python-backend/models/ directory
   # See python-backend/SETUP_GUIDE.md for details
   ```

6. **Start development servers**
   ```bash
   # Terminal 1: Start Python ML backend
   cd python-backend
   python app.py
   
   # Terminal 2: Start Node.js backend
   cd backend
   npm run dev
   
   # Terminal 3: Start frontend
   cd frontend
   npm run dev
   ```

   This will start:
   - Frontend: http://localhost:3000
   - Node.js Backend: http://localhost:3001
   - Python ML Backend: http://localhost:5000

### Using Docker (Alternative)

```bash
# Start all services including Python backend
docker-compose up

# Or run in background
docker-compose up -d

# Start specific services
docker-compose up frontend backend python-backend
```

## 📝 Available Scripts

### Root Level
- `npm run dev` - Start frontend and Node.js backend in development mode
- `npm run build` - Build both applications for production
- `npm run test` - Run tests for both applications

### Frontend
- `npm run dev` - Start Next.js development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run test` - Run Jest tests

### Node.js Backend
- `npm run dev` - Start development server with hot reload
- `npm run build` - Compile TypeScript to JavaScript
- `npm run start` - Start production server

### Python Backend
- `python app.py` - Start Flask ML analytics server
- `python data_streamer.py` - Start data streaming service
- `python validate_models.py` - Validate ML model files
- `python validate_data_files.py` - Validate CSV data files
- `python test_model_loading.py` - Test ML model loading

## 🔧 Configuration

### Environment Variables

#### Frontend (.env.local)
- `NEXT_PUBLIC_API_URL` - Node.js backend API URL
- `NEXT_PUBLIC_PYTHON_API_URL` - Python ML backend URL

#### Python Backend (.env)
- `FLASK_ENV` - Flask environment (development/production)
- `FLASK_DEBUG` - Enable debug mode
- `LOG_LEVEL` - Logging verbosity level
- `PORT` - Server port (default: 5000)
- `DATA_PATH` - Path to CSV data files
- `MODELS_PATH` - Path to ML model files
- `EMAIL_USER` - Email for alert notifications
- `EMAIL_PASSWORD` - Email password/app password
- `FRONTEND_URL` - Frontend URL for CORS
- `CORS_ORIGINS` - Allowed CORS origins

## 🧪 Testing

The project includes comprehensive testing setup:

- **Unit Tests**: Jest for both frontend and backend
- **Integration Tests**: API endpoint testing with Supertest
- **Component Tests**: React Testing Library for UI components

Run tests:
```bash
npm run test              # All tests
npm run test:frontend     # Frontend tests only
npm run test:backend      # Backend tests only
```

## 📚 API Documentation

### Node.js Backend API
- Base URL: `http://localhost:3001`
- Health Check: `GET /health`

### Python ML Backend API
- Base URL: `http://localhost:5000`
- Health Check: `GET /api/health`
- Hotspots: `GET /api/hotspots`
- Alerts: `GET /api/alerts`
- Cases: `GET /api/leo/cases`

**Detailed Documentation:**
- [Python Backend API Documentation](python-backend/API_DOCUMENTATION.md)
- [Setup Guide](python-backend/SETUP_GUIDE.md)
- [Troubleshooting Guide](python-backend/TROUBLESHOOTING.md)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

If you encounter any issues or have questions:

1. Check the [Issues](../../issues) page
2. Create a new issue with detailed information
3. Join our community discussions

---

## 🔒 Security Features

- **Data Privacy**: Anonymized geographic coordinates and complaint data
- **Secure APIs**: CORS-protected endpoints with proper error handling
- **Email Security**: Encrypted SMTP communication for alert notifications
- **Input Validation**: Comprehensive data validation and sanitization

## 🚀 ML Model Pipeline

1. **Data Ingestion**: Real-time processing of cybercrime complaint data
2. **Feature Engineering**: Temporal and geographic feature extraction
3. **Hotspot Detection**: Clustering algorithms for geographic risk zones
4. **Prediction Models**: XGBoost-based fraud pattern recognition
5. **Alert Generation**: Intelligent scoring and prioritization system

## 📊 Dashboard Features

- **Interactive Maps**: Real-time hotspot visualization with risk indicators
- **Alert Management**: Prioritized alert system with location details
- **Trend Analysis**: Historical data analysis and pattern recognition
- **Case Tracking**: Law enforcement case management tools
- **Performance Metrics**: System health and prediction accuracy monitoring

**Stay Safe, Stay Vigilant! 🛡️🔍**# CyberGuard
