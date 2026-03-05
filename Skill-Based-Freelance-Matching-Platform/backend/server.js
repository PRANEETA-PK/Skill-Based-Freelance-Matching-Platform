// backend/server.js
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Enhanced CORS configuration
const corsOptions = {
  origin: process.env.NODE_ENV === 'production' 
    ? ['http://localhost:3000', 'https://your-domain.com']
    : ['http://localhost:3000'],
  credentials: true,
  optionsSuccessStatus: 200
};

// Middleware
app.use(cors(corsOptions));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Request logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Connect to MongoDB with better error handling
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(
      process.env.MONGODB_URI || 'mongodb://localhost:27017/freelance-website',
      {
        useNewUrlParser: true,
        useUnifiedTopology: true,
      }
    );
    
    console.log('✅ MongoDB connected successfully');
    console.log(`📍 Database: ${conn.connection.name}`);
    console.log(`🌐 Host: ${conn.connection.host}`);
    
    // Handle connection events
    mongoose.connection.on('error', (err) => {
      console.error('❌ MongoDB connection error:', err);
    });
    
    mongoose.connection.on('disconnected', () => {
      console.log('⚠️ MongoDB disconnected');
    });
    
    mongoose.connection.on('reconnected', () => {
      console.log('🔄 MongoDB reconnected');
    });
    
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error);
    process.exit(1);
  }
};

// Initialize database connection
connectDB();

// Health check route
app.get('/health', (req, res) => {
  const healthCheck = {
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    mongodb: mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected',
    memory: process.memoryUsage(),
    environment: process.env.NODE_ENV || 'development'
  };
  
  res.status(200).json(healthCheck);
});

// Test route for debugging
app.get('/test', (req, res) => {
  res.json({
    message: 'Server is working!',
    mongodb: mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected',
    timestamp: new Date().toISOString(),
    routes: ['auth', 'projects', 'admin', 'payments'],
    environment: process.env.NODE_ENV || 'development'
  });
});

// Import routes with error handling
let authRoutes, projectRoutes, adminRoutes, paymentRoutes;

try {
  authRoutes = require('./routes/auth');
  projectRoutes = require('./routes/projects');
  adminRoutes = require('./routes/admin');
  paymentRoutes = require('./routes/payments');
  console.log('✅ All routes loaded successfully');
} catch (error) {
  console.error('❌ Error loading routes:', error);
  process.exit(1);
}

// API Routes - Must be before error handling
app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/payments', paymentRoutes);

// Serve static files for uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Basic route
app.get('/', (req, res) => {
  res.json({ 
    message: 'FreelanceHub API is running!',
    version: '1.0.0',
    endpoints: {
      auth: '/api/auth',
      projects: '/api/projects',
      admin: '/api/admin',
      payments: '/api/payments'
    },
    documentation: '/api/docs',
    health: '/health'
  });
});

// API documentation route
app.get('/api/docs', (req, res) => {
  res.json({
    title: 'FreelanceHub API Documentation',
    version: '1.0.0',
    endpoints: {
      auth: {
        'POST /api/auth/register': 'Register new user',
        'POST /api/auth/login': 'Login user',
        'GET /api/auth/me': 'Get current user'
      },
      projects: {
        'GET /api/projects': 'Get all projects',
        'POST /api/projects': 'Create new project',
        'GET /api/projects/:id': 'Get project by ID',
        'DELETE /api/projects/:id': 'Delete project',
        'GET /api/projects/user/my-projects': 'Get user projects'
      },
      admin: {
        'GET /api/admin/stats': 'Get admin statistics',
        'GET /api/admin/users': 'Get all users',
        'GET /api/admin/projects': 'Get all projects',
        'DELETE /api/admin/users/:id': 'Delete user',
        'DELETE /api/admin/projects/:id': 'Delete project'
      },
      payments: {
        'POST /api/payments/submit-proof': 'Submit payment proof',
        'GET /api/payments/history': 'Get payment history',
        'GET /api/payments/:id': 'Get payment details',
        'GET /api/payments/admin/all': 'Get all payments (admin)',
        'PATCH /api/payments/admin/:id/status': 'Update payment status (admin)',
        'GET /api/payments/proof/:filename': 'View payment proof image'
      }
    }
  });
});

// Handle 404 for API routes
app.use(/^\/api\//, (req, res) => {
  res.status(404).json({
    error: 'API endpoint not found',
    path: req.path,
    method: req.method,
    availableEndpoints: ['/api/auth', '/api/projects', '/api/admin', '/api/payments']
  });
});


// Global error handling middleware
app.use((err, req, res, next) => {
  console.error('🚨 Server Error:', {
    message: err.message,
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
    url: req.url,
    method: req.method,
    timestamp: new Date().toISOString()
  });

  // Handle specific error types
  if (err.name === 'ValidationError') {
    return res.status(400).json({
      error: 'Validation Error',
      message: err.message,
      details: err.errors
    });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({
      error: 'Invalid ID format',
      message: 'The provided ID is not valid'
    });
  }

  if (err.code === 11000) {
    return res.status(400).json({
      error: 'Duplicate Error',
      message: 'Resource already exists'
    });
  }

  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({
      error: 'File too large',
      message: 'Maximum file size is 5MB'
    });
  }

  // Default error response
  res.status(err.status || 500).json({
    error: process.env.NODE_ENV === 'development' ? err.message : 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err, promise) => {
  console.error('🚨 Unhandled Promise Rejection:', err);
  if (server) {
    server.close(() => {
      process.exit(1);
    });
  } else {
    process.exit(1);
  }
});

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  console.error('🚨 Uncaught Exception:', err);
  process.exit(1);
});

// Start server
const server = app.listen(PORT, () => {
  console.log('\n🎉 ===== SERVER STARTED SUCCESSFULLY =====');
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`🌐 Local access: http://localhost:${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health`);
  console.log(`📚 API docs: http://localhost:${PORT}/api/docs`);
  console.log(`🧪 Test endpoint: http://localhost:${PORT}/test`);
  console.log(`📁 File uploads: http://localhost:${PORT}/uploads`);
  console.log('\n📍 Available API endpoints:');
  console.log('   🔐 Authentication:');
  console.log('      POST /api/auth/register   - Register user');
  console.log('      POST /api/auth/login      - Login user');
  console.log('      GET  /api/auth/me         - Get current user');
  console.log('\n   💼 Projects:');
  console.log('      GET    /api/projects           - Get all projects');
  console.log('      POST   /api/projects           - Create project');
  console.log('      GET    /api/projects/:id       - Get project details');
  console.log('      DELETE /api/projects/:id       - Delete project');
  console.log('      GET    /api/projects/user/my-projects - Get user projects');
  console.log('\n   👑 Admin:');
  console.log('      GET    /api/admin/stats        - Get admin stats');
  console.log('      GET    /api/admin/users        - Get all users');
  console.log('      GET    /api/admin/projects     - Get all projects');
  console.log('      DELETE /api/admin/users/:id    - Delete user');
  console.log('      DELETE /api/admin/projects/:id - Delete project');
  console.log('\n   💳 Payments:');
  console.log('      POST   /api/payments/submit-proof    - Submit payment proof');
  console.log('      GET    /api/payments/history         - Get payment history');
  console.log('      GET    /api/payments/:id             - Get payment details');
  console.log('      GET    /api/payments/admin/all       - Get all payments (admin)');
  console.log('      PATCH  /api/payments/admin/:id/status - Update payment status');
  console.log('      GET    /api/payments/proof/:filename - View payment proof');
  console.log('\n🎯 Environment:', process.env.NODE_ENV || 'development');
  console.log('==========================================\n');
});

// Graceful shutdown (moved after server definition)
process.on('SIGTERM', () => {
  console.log('👋 SIGTERM received. Shutting down gracefully...');
  
  server.close(() => {
    console.log('💤 Process terminated');
    mongoose.connection.close();
  });
});

process.on('SIGINT', () => {
  console.log('\n👋 SIGINT received. Shutting down gracefully...');
  
  server.close(() => {
    console.log('💤 Process terminated');
    mongoose.connection.close();
    process.exit(0);
  });
});

module.exports = app;