require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const app = express();

// ─── Security & Utilities ─────────────────────────────────────────────────────
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
}));
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ─── Routes ──────────────────────────────────────────────────────────────────
app.use('/api/auth',      require('./modules/auth/auth.routes'));
app.use('/api/users',     require('./modules/users/users.routes'));
app.use('/api/orders',    require('./modules/orders/orders.routes'));
app.use('/api/workflow',  require('./modules/workflow/workflow.routes'));
app.use('/api/shipments', require('./modules/shipments/shipments.routes'));
app.use('/api/finance',   require('./modules/finance/finance.routes'));
app.use('/api/vendors',   require('./modules/vendors/vendors.routes'));
app.use('/api/locations', require('./modules/locations/locations.routes'));
app.use('/api/dashboard', require('./modules/dashboard/dashboard.routes'));
app.use('/api/audit',     require('./modules/audit/audit.routes'));
app.use('/api/reports',   require('./modules/reports/reports.routes'));

// ─── Health check ────────────────────────────────────────────────────────────
app.get('/api/health', (req, res) => res.json({ status: 'ok', service: 'LWMS API', timestamp: new Date() }));

// ─── Global Error Handler ─────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  const status = err.status || err.code || 500;
  const message = err.message || 'Internal server error';

  // Don't log 401/403 as errors
  if (typeof status !== 'number' || status >= 500) {
    console.error(`[ERROR] ${req.method} ${req.path}:`, err.message || err);
  }

  // ── Postgres error codes ─────────────────────────────────────────────────
  if (err.code === '23505') {
    return res.status(409).json({ error: 'A record with this value already exists', code: 409 });
  }
  if (err.code === '23503') {
    return res.status(400).json({ error: 'Referenced record does not exist', code: 400 });
  }
  // Connection refused / bad credentials / timeout
  if (['ECONNREFUSED', 'ETIMEDOUT', '28P01', '3D000', 'ENOTFOUND'].includes(err.code) ||
      err.message?.includes('Invalid URL') ||
      err.message?.includes('connect ECONNREFUSED')) {
    return res.status(503).json({
      error: 'Database unavailable. Please check your DATABASE_URL in backend/.env and try again.',
      code: 503,
    });
  }

  res.status(typeof status === 'number' && status >= 100 && status < 600 ? status : 500)
    .json({ error: message, code: typeof status === 'number' ? status : 500 });
});

module.exports = app;
