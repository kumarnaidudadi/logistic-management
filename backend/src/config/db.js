const { Pool } = require('pg');
require('dotenv').config();

// ── Startup guard: catch missing / placeholder DATABASE_URL early ──────────
const rawUrl = process.env.DATABASE_URL || '';
if (!rawUrl || rawUrl.includes('[PASSWORD]') || rawUrl.includes('[PROJECT-REF]')) {
  console.error('\n❌  DATABASE_URL is not configured in backend/.env');
  console.error('    Open backend/.env and set DATABASE_URL to your Supabase connection string.');
  console.error('    Get it from: Supabase Dashboard → Settings → Database → Connection string → URI\n');
  process.exit(1);
}

// Validate URL format before passing to pg
if (!rawUrl.startsWith('postgresql://') && !rawUrl.startsWith('postgres://')) {
  console.error('\n❌  DATABASE_URL must start with postgresql:// or postgres://\n');
  process.exit(1);
}

const pool = new Pool({
  connectionString: rawUrl,
  ssl: { rejectUnauthorized: false }, // required for Supabase
  connectionTimeoutMillis: 10000,
  idleTimeoutMillis: 30000,
});

pool.on('connect', () => {
  if (process.env.NODE_ENV !== 'development') return;
  console.log('✅ Connected to PostgreSQL (Supabase)');
});

pool.on('error', (err) => {
  console.error('❌ Unexpected DB pool error:', err.message);
});

module.exports = pool;
