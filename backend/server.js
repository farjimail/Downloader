/**
 * Video Downloader API Server
 * Express backend for downloading videos from YouTube, Instagram, and Facebook
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const downloadRoutes = require('./routes/download');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:5173', 'http://localhost:3000'],
  credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging middleware (development)
if (process.env.NODE_ENV !== 'production') {
  app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
    next();
  });
}

// Routes
app.use('/api', downloadRoutes);

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    name: 'Video Downloader API',
    version: '1.0.0',
    endpoints: {
      health: 'GET /api/health',
      download: 'POST /api/download'
    }
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found'
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({
    success: false,
    error: 'Internal server error'
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════════╗
║     Video Downloader API Server            ║
╠════════════════════════════════════════════╣
║  Port: ${PORT}                            
║  Environment: ${process.env.NODE_ENV || 'development'}                   
║  CORS: Enabled                             
╚════════════════════════════════════════════╝
  `);
});

module.exports = app;
