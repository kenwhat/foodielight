const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '../config/.env') });

// Verify required environment variables
if (!process.env.JWT_SECRET) {
  console.error('❌ CRITICAL: JWT_SECRET is not set in .env file!');
  console.error('Make sure config/.env has JWT_SECRET defined');
  process.exit(1);
}

if (!process.env.MONGODB_URI) {
  console.error('❌ CRITICAL: MONGODB_URI is not set in .env file!');
  process.exit(1);
}

console.log('✅ Environment variables loaded:');
console.log('  - JWT_SECRET:', process.env.JWT_SECRET ? 'SET' : 'NOT SET');
console.log('  - MONGODB_URI:', process.env.MONGODB_URI ? 'SET' : 'NOT SET');
console.log('  - PORT:', process.env.PORT || 5000);

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Request logging middleware - DISABLED to reduce console spam
// Uncomment below if you need detailed request logging for debugging
/*
app.use((req, res, next) => {
  console.log(`\n[${new Date().toISOString()}] ${req.method} ${req.path}`);
  console.log('Headers:', req.headers);
  if (req.method !== 'GET') {
    console.log('Body:', req.body);
  }
  next();
});
*/

// Serve static files from public folder
app.use(express.static(path.join(__dirname, '../public')));

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('✅ MongoDB connected successfully'))
.catch(err => console.error('❌ MongoDB connection error:', err));

// Routes
app.use('/api/auth', require('../routes/auth'));
app.use('/api/menu', require('../routes/menu'));
app.use('/api/orders', require('../routes/orders'));
app.use('/api/cart', require('../routes/cart'));
app.use('/api/users', require('../routes/users'));
app.use('/api/reviews', require('../routes/reviews'));
app.use('/', require('../routes/tracking'));

// Test route for debugging
app.post('/api/test-order', (req, res) => {
  console.log('[TEST ROUTE] Request body:', req.body);
  res.json({ 
    message: 'Test endpoint received data',
    receivedData: req.body,
    timestamp: new Date()
  });
});

// Basic route
app.get('/api/health', (req, res) => {
  res.json({ status: 'Server is running', timestamp: new Date() });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error',
    status: err.status || 500
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🍔 Foodie's Delight server running on port ${PORT}`);
  console.log(`📝 API Health Check: http://localhost:${PORT}/api/health`);
  console.log(`🌐 Frontend URL: http://127.0.0.1:5500/public/index.html`);
});
