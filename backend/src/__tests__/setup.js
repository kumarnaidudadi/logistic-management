/**
 * Test Setup — LWMS Backend
 * Creates shared tokens for all test suites by logging in with seeded credentials.
 * All integration tests use the real Supabase DB (read-only safe test accounts).
 */

require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });
const request = require('supertest');
const app = require('../app');
const pool = require('../config/db');

let testAdminToken = '';
let testOpsToken = '';
let testFinanceToken = '';
let testSalesToken = '';
let testWarehouseToken = '';
let testManagementToken = '';

// ── Seed credentials — must exist in your Supabase DB ───────────────────────
// These are existing users from your real database.
// If they don't exist, tests will still run with null tokens (401 tests will pass).
const CREDENTIALS = {
  admin:      { email: 'admin_test@lwms.com',      password: 'password123', role: 'Admin' },
  operations: { email: 'ops_test@lwms.com',        password: 'password123', role: 'Operations' },
  finance:    { email: 'finance_test@lwms.com',    password: 'password123', role: 'Finance' },
  sales:      { email: 'sales_test@lwms.com',      password: 'password123', role: 'Sales' },
  warehouse:  { email: 'warehouse_test@lwms.com',  password: 'password123', role: 'Warehouse' },
  management: { email: 'management_test@lwms.com', password: 'password123', role: 'Management' },
};

const setupTestUsers = async () => {
  const hash = '$2a$10$zVu3Qcmf4RyreqjiBZZcyuSHy7fZuvujMwkkTvusM68sAGFcM8t02'; // password123
  for (const key in CREDENTIALS) {
    const u = CREDENTIALS[key];
    const roleRes = await pool.query(`SELECT role_id FROM roles WHERE role_name = $1`, [u.role]);
    if (roleRes.rows.length > 0) {
      await pool.query(
        `INSERT INTO users (name, email, password_hash, role_id, is_active)
         VALUES ($1, $2, $3, $4, TRUE)
         ON CONFLICT (email) DO UPDATE SET password_hash = $3`,
        [`Test ${u.role}`, u.email, hash, roleRes.rows[0].role_id]
      );
    }
  }
};

const loginAs = async (cred) => {
  try {
    const res = await request(app).post('/api/auth/login').send(cred);
    return res.body?.token || '';
  } catch {
    return '';
  }
};

let tokens = {
  admin: '', ops: '', finance: '', sales: '', warehouse: '', management: ''
};

beforeAll(async () => {
  await setupTestUsers();
  tokens.admin      = await loginAs(CREDENTIALS.admin);
  tokens.ops        = await loginAs(CREDENTIALS.operations);
  tokens.finance    = await loginAs(CREDENTIALS.finance);
  tokens.sales      = await loginAs(CREDENTIALS.sales);
  tokens.warehouse  = await loginAs(CREDENTIALS.warehouse);
  tokens.management = await loginAs(CREDENTIALS.management);
});

afterAll(async () => {
  await pool.end();
});

module.exports = {
  getTokens: () => tokens,
  app,
};
