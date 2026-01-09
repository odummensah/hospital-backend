const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
require('dotenv').config();

// Test database connection
const db = require('./config/database');

// Create Express app
const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

// Import routes (we'll create these next)
const patientRoutes = require('./routes/patientRoutes');
const doctorRoutes = require('./routes/doctorRoutes');
const appointmentRoutes = require('./routes/appointmentRoutes');

// Mount routes
app.use('/api/patients', patientRoutes);
app.use('/api/doctors', doctorRoutes);
app.use('/api/appointments', appointmentRoutes);

// Health check route
app.get('/api/health', async (req, res) => {
  try {
    // Test database connection
    const [result] = await db.query('SELECT 1 as connected');
    
    res.status(200).json({
      success: true,
      message: 'Hospital Management System API is running',
      database: 'Connected to XAMPP MySQL',
      timestamp: new Date().toISOString(),
      version: '1.0.0'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'API is running but database connection failed',
      error: error.message
    });
  }
});

// Welcome route
app.get('/', (req, res) => {
  res.json({
    message: '🏥 Hospital Management System API',
    documentation: {
      health: 'GET /api/health',
      patients: 'GET /api/patients',
      doctors: 'GET /api/doctors',
      appointments: 'GET /api/appointments'
    },
    database: 'XAMPP MySQL (http://localhost/phpmyadmin)'
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Server Error:', err);
  
  // MySQL duplicate entry error
  if (err.code === 'ER_DUP_ENTRY') {
    return res.status(400).json({
      success: false,
      message: 'Duplicate entry found'
    });
  }
  
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error'
  });
});

const PORT = process.env.PORT || 5001;

app.listen(PORT, () => {
  console.log(`
  🏥 Hospital Management System
  ==============================
  ✅ Backend server running on port ${PORT}
  ✅ API: http://localhost:${PORT}
  ✅ Health check: http://localhost:${PORT}/api/health
  
  📊 Database: XAMPP MySQL
  🔗 phpMyAdmin: http://localhost/phpmyadmin
  
  📌 Next: Test API with:
  curl http://localhost:${PORT}/api/health -UseBasicParsing
  `);
});