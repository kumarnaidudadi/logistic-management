const { Pool } = require('pg');
require('dotenv').config();

const ref = 'bvcjpjwvdjhqcchmoyld';
const pass = 'DadiKumar2005';
const regions = ['ap-southeast-1', 'ap-south-1', 'us-east-1', 'eu-west-1'];

console.log('Testing pooler regions...\n');

regions.forEach(region => {
  const url = `postgresql://postgres.${ref}:${pass}@aws-0-${region}.pooler.supabase.com:5432/postgres`;
  const pool = new Pool({ connectionString: url, ssl: { rejectUnauthorized: false }, connectionTimeoutMillis: 8000 });
  pool.query('SELECT NOW() as t')
    .then(r => { console.log(`✅ Connected via ${region}! Time: ${r.rows[0].t}`); console.log(`URL: ${url}`); pool.end(); })
    .catch(e => { console.log(`❌ ${region}: ${e.message}`); pool.end(); });
});
