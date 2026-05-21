require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const connectDB = require('./config/db');

const app = express();
connectDB();

app.use(cors({
  origin: (origin, callback) => {
    if (
      !origin ||
      origin === 'null' ||
      origin.startsWith('http://localhost') ||
      origin.startsWith('http://127.0.0.1')
    ) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use((req, _res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
  next();
});

app.use(express.static(path.join(__dirname, 'frontend')));

app.use('/api/auth',     require('./routes/auth'));
app.use('/api/products', require('./routes/products'));
app.use('/api/cart',     require('./routes/cart'));
app.use('/api/orders',   require('./routes/orders'));

app.get('/api', (_req, res) => {
  res.json({
    success: true,
    message: '🛒 Stationery Store API is running!',
    frontend: 'Open http://localhost:5000 in your browser',
    endpoints: {
      auth:     ['POST /api/auth/register', 'POST /api/auth/login', 'GET /api/auth/me'],
      products: ['GET /api/products', 'GET /api/products/:id'],
      cart:     ['GET /api/cart', 'POST /api/cart/add', 'PUT /api/cart/:id', 'DELETE /api/cart/:id'],
      orders:   ['POST /api/orders', 'GET /api/orders'],
    },
  });
});

app.use((_req, res) => {
  res.status(404).json({ success: false, message: 'Route not found.' });
});

app.use((err, _req, res, _next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ success: false, message: 'Internal server error.' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`\n🚀 Server running!`);
  console.log(`🌐 Open your app → http://localhost:${PORT}`);
  console.log(`📡 API health   → http://localhost:${PORT}/api\n`);
});
