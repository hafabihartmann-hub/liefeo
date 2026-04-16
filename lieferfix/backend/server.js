const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Initialize DB on startup
require('./db/database').getDb();

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/restaurants', require('./routes/restaurants'));
app.use('/api/orders', require('./routes/orders'));
app.use('/api/reservations', require('./routes/reservations'));
app.use('/api/loyalty', require('./routes/loyalty'));
app.use('/api', require('./routes/loyalty')); // also mounts /api/coupons/validate

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', version: '1.0.0', service: 'LieferFix API' });
});

app.listen(PORT, () => {
  console.log(`🚀 LieferFix Backend läuft auf http://localhost:${PORT}`);
  console.log(`📖 API: http://localhost:${PORT}/api/health`);
});
