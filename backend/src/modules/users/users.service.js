const pool = require('../../config/db');
const bcrypt = require('bcryptjs');

const getAllUsers = async () => {
  const result = await pool.query(
    `SELECT u.user_id, u.name, u.email, u.phone, u.is_active, u.created_at,
            r.role_name, r.role_id
     FROM users u LEFT JOIN roles r ON u.role_id = r.role_id
     ORDER BY u.created_at DESC`
  );
  return result.rows;
};

const createUser = async ({ name, email, phone, password, role_id }) => {
  const passwordHash = await bcrypt.hash(password, 10);
  const result = await pool.query(
    `INSERT INTO users (name, email, phone, password_hash, role_id)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING user_id, name, email, phone, role_id, created_at`,
    [name, email, phone, passwordHash, role_id]
  );
  return result.rows[0];
};

const updateUser = async (id, { name, email, phone, role_id, is_active }) => {
  const result = await pool.query(
    `UPDATE users SET
       name = COALESCE($1, name),
       email = COALESCE($2, email),
       phone = COALESCE($3, phone),
       role_id = COALESCE($4, role_id),
       is_active = COALESCE($5, is_active)
     WHERE user_id = $6
     RETURNING user_id, name, email, phone, role_id, is_active`,
    [name, email, phone, role_id, is_active, id]
  );
  if (result.rows.length === 0) throw { status: 404, message: 'User not found' };
  return result.rows[0];
};

const deleteUser = async (id) => {
  const result = await pool.query(
    `UPDATE users SET is_active = FALSE WHERE user_id = $1
     RETURNING user_id, name`,
    [id]
  );
  if (result.rows.length === 0) throw { status: 404, message: 'User not found' };
  return result.rows[0];
};

const getRoles = async () => {
  const result = await pool.query('SELECT * FROM roles ORDER BY role_name');
  return result.rows;
};

module.exports = { getAllUsers, createUser, updateUser, deleteUser, getRoles };
