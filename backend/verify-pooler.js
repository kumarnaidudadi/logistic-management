const { Pool } = require('pg');
require('dotenv').config();

console.log('--- Supabase Pooler Connection Test ---');
console.log('Target:', process.env.DATABASE_URL.split('@')[1]); // Log host part for safety

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false
  },
  connectionTimeoutMillis: 10000
});

async function testConnection() {
  try {
    const start = Date.now();
    const res = await pool.query('SELECT NOW() as current_time, current_database() as db_name');
    const end = Date.now();
    
    console.log('\n✅ CONNECTION SUCCESSFUL!');
    console.log('Time at DB:', res.rows[0].current_time);
    console.log('Database:', res.rows[0].db_name);
    console.log('Latency:', end - start, 'ms');
    
  } catch (err) {
    console.error('\n❌ CONNECTION FAILED!');
    console.error('Error Message:', err.message);
    
    if (err.message.includes('password authentication failed')) {
      console.log('\n💡 Tip: Check if your password in .env is correct.');
    } else if (err.message.includes('ETIMEDOUT') || err.message.includes('ENOTFOUND')) {
      console.log('\n💡 Tip: This might be a firewall or network issue.');
    }
  } finally {
    await pool.end();
  }
}

testConnection();
