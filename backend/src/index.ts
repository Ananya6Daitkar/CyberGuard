import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import { createServer } from 'http';
import { Server } from 'socket.io';
import axios from 'axios';

// Load environment variables
dotenv.config();

const app = express();
const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

const PORT = process.env.PORT || 3001;
const PYTHON_API_URL = process.env.PYTHON_API_URL || 'http://localhost:5002';

// Middleware
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:3000",
  credentials: true
}));
app.use(morgan('combined'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Health check endpoint
app.get('/health', async (req, res) => {
  try {
    // Check Python backend health
    const pythonHealth = await axios.get(`${PYTHON_API_URL}/api/health`, { timeout: 5000 });
    
    res.status(200).json({ 
      status: 'OK', 
      message: 'Cyber Fraud Dashboard API is running',
      timestamp: new Date().toISOString(),
      services: {
        nodejs: 'healthy',
        python_ml: pythonHealth.data.status || 'unknown'
      }
    });
  } catch (error) {
    res.status(200).json({ 
      status: 'OK', 
      message: 'Cyber Fraud Dashboard API is running',
      timestamp: new Date().toISOString(),
      services: {
        nodejs: 'healthy',
        python_ml: 'unavailable'
      }
    });
  }
});

// Proxy endpoints for Python ML backend
app.get('/api/hotspots', async (req, res) => {
  try {
    const response = await axios.get(`${PYTHON_API_URL}/api/hotspots`, { timeout: 10000 });
    res.json(response.data);
  } catch (error: any) {
    console.error('Error fetching hotspots:', error.message);
    res.status(500).json({
      error: 'Failed to fetch hotspots',
      message: error.message,
      fallback: true,
      data: []
    });
  }
});

app.get('/api/alerts', async (req, res) => {
  try {
    const { lang, limit } = req.query;
    const params = new URLSearchParams();
    if (lang) params.append('lang', lang as string);
    if (limit) params.append('limit', limit as string);
    
    const response = await axios.get(`${PYTHON_API_URL}/api/alerts?${params}`, { timeout: 10000 });
    res.json(response.data);
  } catch (error: any) {
    console.error('Error fetching alerts:', error.message);
    res.status(500).json({
      error: 'Failed to fetch alerts',
      message: error.message,
      fallback: true,
      data: []
    });
  }
});

app.get('/api/leo/cases', async (req, res) => {
  try {
    const response = await axios.get(`${PYTHON_API_URL}/api/leo/cases`, { timeout: 10000 });
    res.json(response.data);
  } catch (error: any) {
    console.error('Error fetching cases:', error.message);
    res.status(500).json({
      error: 'Failed to fetch cases',
      message: error.message,
      data: []
    });
  }
});

app.get('/api/leo/case/:caseId', async (req, res) => {
  try {
    const { caseId } = req.params;
    const response = await axios.get(`${PYTHON_API_URL}/api/leo/case/${caseId}`, { timeout: 10000 });
    res.json(response.data);
  } catch (error: any) {
    console.error('Error fetching case:', error.message);
    res.status(500).json({
      error: 'Failed to fetch case',
      message: error.message
    });
  }
});

app.post('/api/leo/case/:caseId', async (req, res) => {
  try {
    const { caseId } = req.params;
    const response = await axios.post(`${PYTHON_API_URL}/api/leo/case/${caseId}`, req.body, { 
      timeout: 10000,
      headers: { 'Content-Type': 'application/json' }
    });
    res.json(response.data);
  } catch (error: any) {
    console.error('Error updating case:', error.message);
    res.status(500).json({
      error: 'Failed to update case',
      message: error.message
    });
  }
});

// Socket.io connection handling
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);
  
  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

// Error handling middleware
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    error: {
      code: 'INTERNAL_SERVER_ERROR',
      message: 'Something went wrong!',
      timestamp: new Date().toISOString()
    }
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    error: {
      code: 'NOT_FOUND',
      message: 'Route not found',
      timestamp: new Date().toISOString()
    }
  });
});

server.listen(PORT, () => {
  console.log(`🚀 GamifyX API server running on port ${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health`);
});