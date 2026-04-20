const pool = require('../../config/db');

const getAll = async () => {
  const result = await pool.query('SELECT * FROM locations ORDER BY location_name');
  return result.rows;
};
const create = async ({ location_name, region, address }) => {
  const result = await pool.query(
    `INSERT INTO locations (location_name, region, address) VALUES ($1,$2,$3) RETURNING *`,
    [location_name, region, address]
  );
  return result.rows[0];
};
const update = async (id, { location_name, region, address }) => {
  const result = await pool.query(
    `UPDATE locations SET
       location_name = COALESCE($1, location_name),
       region = COALESCE($2, region),
       address = COALESCE($3, address)
     WHERE location_id = $4 RETURNING *`,
    [location_name, region, address, id]
  );
  if (result.rows.length === 0) throw { status: 404, message: 'Location not found' };
  return result.rows[0];
};
const remove = async (id) => {
  const result = await pool.query('DELETE FROM locations WHERE location_id = $1 RETURNING *', [id]);
  if (result.rows.length === 0) throw { status: 404, message: 'Location not found' };
  return result.rows[0];
};

module.exports = { getAll, create, update, remove };
