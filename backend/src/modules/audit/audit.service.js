const pool = require('../../config/db');

const getAuditLogs = async (filters) => {
  let query = `
    SELECT a.*, u.name AS performed_by_name
    FROM audit_log a
    LEFT JOIN users u ON a.performed_by = u.user_id
    WHERE 1=1
  `;
  const params = [];
  let idx = 1;

  if (filters.entity_type) {
    query += ` AND a.entity_type = $${idx++}`;
    params.push(filters.entity_type);
  }
  if (filters.performed_by) {
    query += ` AND a.performed_by = $${idx++}`;
    params.push(filters.performed_by);
  }
  if (filters.from) {
    query += ` AND a.timestamp >= $${idx++}`;
    params.push(filters.from);
  }
  if (filters.to) {
    query += ` AND a.timestamp <= $${idx++}`;
    params.push(filters.to);
  }
  query += ' ORDER BY a.timestamp DESC LIMIT 500';

  const result = await pool.query(query, params);
  return result.rows;
};

const getEntityAuditLogs = async (entityType, entityId) => {
  const result = await pool.query(
    `SELECT a.*, u.name AS performed_by_name
     FROM audit_log a
     LEFT JOIN users u ON a.performed_by = u.user_id
     WHERE a.entity_type = $1 AND a.entity_id = $2
     ORDER BY a.timestamp DESC`,
    [entityType, entityId]
  );
  return result.rows;
};

module.exports = { getAuditLogs, getEntityAuditLogs };
