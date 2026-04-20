const pool = require('../../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { logAudit } = require('../../middleware/auditLogger');

const login = async (email, password) => {
  const result = await pool.query(
    `SELECT u.*, r.role_name FROM users u
     JOIN roles r ON u.role_id = r.role_id
     WHERE u.email = $1 AND u.is_active = TRUE`,
    [email]
  );

  if (result.rows.length === 0) {
    throw { status: 401, message: 'Invalid email or password' };
  }

  const user = result.rows[0];
  const isMatch = await bcrypt.compare(password, user.password_hash);
  if (!isMatch) {
    throw { status: 401, message: 'Invalid email or password' };
  }

  const token = jwt.sign(
    {
      userId: user.user_id,
      roleId: user.role_id,
      roleName: user.role_name,
      name: user.name,
      email: user.email,
    },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
  );

  await logAudit({
    entityType: 'users',
    entityId: user.user_id,
    actionType: 'LOGIN',
    performedBy: user.user_id,
    description: `User ${user.name} logged in`,
  });

  return {
    token,
    user: {
      userId: user.user_id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role_name,
      roleId: user.role_id,
    },
  };
};

const logout = async (userId, userName) => {
  await logAudit({
    entityType: 'users',
    entityId: userId,
    actionType: 'LOGOUT',
    performedBy: userId,
    description: `User ${userName} logged out`,
  });
};

const getMe = async (userId) => {
  const result = await pool.query(
    `SELECT u.user_id, u.name, u.email, u.phone, u.created_at, r.role_name, r.role_id
     FROM users u JOIN roles r ON u.role_id = r.role_id
     WHERE u.user_id = $1`,
    [userId]
  );
  if (result.rows.length === 0) throw { status: 404, message: 'User not found' };
  return result.rows[0];
};

const register = async ({ name, email, phone, password }) => {
  // Check if email already in use
  const existing = await pool.query('SELECT user_id FROM users WHERE email = $1', [email]);
  if (existing.rows.length > 0) {
    throw { status: 409, message: 'An account with this email already exists' };
  }

  // Default role = Sales (least privilege for self-registration)
  const roleResult = await pool.query(`SELECT role_id FROM roles WHERE role_name = 'Sales'`);
  if (roleResult.rows.length === 0) throw { status: 500, message: 'Default role not found' };
  const roleId = roleResult.rows[0].role_id;

  const passwordHash = await bcrypt.hash(password, 10);

  const result = await pool.query(
    `INSERT INTO users (name, email, phone, password_hash, role_id)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING user_id, name, email, phone, role_id`,
    [name, email, phone || null, passwordHash, roleId]
  );
  const newUser = result.rows[0];

  await logAudit({
    entityType: 'users',
    entityId: newUser.user_id,
    actionType: 'CREATE',
    performedBy: newUser.user_id,
    description: `New account registered: ${name} (${email}) — role: Sales`,
  });

  // Auto-login: return JWT just like login
  const token = jwt.sign(
    { userId: newUser.user_id, roleId, roleName: 'Sales', name, email },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
  );

  return {
    token,
    user: { userId: newUser.user_id, name, email, phone: phone || null, role: 'Sales', roleId },
  };
};

module.exports = { login, logout, getMe, register };
