const pool = require('../../config/db');

const getAll = async () => {
  const result = await pool.query('SELECT * FROM vendors ORDER BY vendor_name');
  return result.rows;
};
const create = async ({ vendor_name, contact_email, contact_phone, address }) => {
  const result = await pool.query(
    `INSERT INTO vendors (vendor_name, contact_email, contact_phone, address)
     VALUES ($1,$2,$3,$4) RETURNING *`,
    [vendor_name, contact_email, contact_phone, address]
  );
  return result.rows[0];
};
const update = async (id, { vendor_name, contact_email, contact_phone, address }) => {
  const result = await pool.query(
    `UPDATE vendors SET
       vendor_name = COALESCE($1, vendor_name),
       contact_email = COALESCE($2, contact_email),
       contact_phone = COALESCE($3, contact_phone),
       address = COALESCE($4, address)
     WHERE vendor_id = $5 RETURNING *`,
    [vendor_name, contact_email, contact_phone, address, id]
  );
  if (result.rows.length === 0) throw { status: 404, message: 'Vendor not found' };
  return result.rows[0];
};
const remove = async (id) => {
  const result = await pool.query('DELETE FROM vendors WHERE vendor_id = $1 RETURNING *', [id]);
  if (result.rows.length === 0) throw { status: 404, message: 'Vendor not found' };
  return result.rows[0];
};

module.exports = { getAll, create, update, remove };
