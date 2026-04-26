const pool = require('../../config/db');
const { logAudit } = require('../../middleware/auditLogger');

const ALL_ROLES = ['Admin', 'Operations', 'Warehouse', 'Transport', 'Finance', 'Sales', 'Management'];
const SALES_RESTRICTED_ROLES = ['Sales'];
const FINANCE_ONLY_ROLES = ['Finance', 'Admin'];

const getOrders = async (filters, roleName) => {
  let query = `
    SELECT o.order_id, o.order_details, o.order_type, o.created_date,
           o.current_status, o.responsible_department,
           v.vendor_name, l.location_name,
           u.name AS created_by_name, o.created_by,
           (SELECT json_agg(DISTINCT wh.changed_by) FROM workflow_history wh WHERE wh.order_id = o.order_id) AS handled_by
    FROM orders o
    LEFT JOIN vendors v ON o.vendor_id = v.vendor_id
    LEFT JOIN locations l ON o.location_id = l.location_id
    LEFT JOIN users u ON o.created_by = u.user_id
    WHERE 1=1
  `;
  const params = [];
  let idx = 1;

  if (filters.status) {
    query += ` AND o.current_status = $${idx++}`;
    params.push(filters.status);
  }
  if (filters.department) {
    query += ` AND o.responsible_department = $${idx++}`;
    params.push(filters.department);
  }
  if (filters.delayed === 'true') {
    query += ` AND o.current_status = 'Delayed'`;
  }
  if (filters.from) {
    query += ` AND o.created_date >= $${idx++}`;
    params.push(filters.from);
  }
  if (filters.to) {
    query += ` AND o.created_date <= $${idx++}`;
    params.push(filters.to);
  }

  query += ' ORDER BY o.created_date DESC';
  const result = await pool.query(query, params);

  // Sales role: strip internal/financial fields
  if (SALES_RESTRICTED_ROLES.includes(roleName)) {
    return result.rows.map(o => ({
      order_id: o.order_id,
      order_type: o.order_type,
      current_status: o.current_status,
      created_date: o.created_date,
      vendor_name: o.vendor_name,
      location_name: o.location_name,
    }));
  }
  return result.rows;
};

const getOrderById = async (id, roleName) => {
  const orderResult = await pool.query(
    `SELECT o.*, v.vendor_name, l.location_name, u.name AS created_by_name
     FROM orders o
     LEFT JOIN vendors v ON o.vendor_id = v.vendor_id
     LEFT JOIN locations l ON o.location_id = l.location_id
     LEFT JOIN users u ON o.created_by = u.user_id
     WHERE o.order_id = $1`,
    [id]
  );
  if (orderResult.rows.length === 0) throw { status: 404, message: 'Order not found' };

  const historyResult = await pool.query(
    `SELECT wh.*, ws.stage_name, u.name AS changed_by_name
     FROM workflow_history wh
     JOIN workflow_stages ws ON wh.stage_id = ws.stage_id
     LEFT JOIN users u ON wh.changed_by = u.user_id
     WHERE wh.order_id = $1
     ORDER BY wh.change_timestamp ASC`,
    [id]
  );

  const order = orderResult.rows[0];
  const response = { ...order, workflow_history: historyResult.rows };

  if (SALES_RESTRICTED_ROLES.includes(roleName)) {
    const { order_details, responsible_department, created_by, created_by_name, ...safeOrder } = response;
    return { ...safeOrder, workflow_history: [] };
  }
  return response;
};

const createOrder = async ({ order_details, order_type, responsible_department, vendor_id, location_id }, userId) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const orderResult = await client.query(
      `INSERT INTO orders (order_details, order_type, responsible_department, vendor_id, location_id, created_by, current_status)
       VALUES ($1, $2, $3, $4, $5, $6, 'Created')
       RETURNING *`,
      [order_details, order_type, responsible_department, vendor_id, location_id, userId]
    );
    const order = orderResult.rows[0];

    // First workflow history entry
    const stageResult = await client.query(
      `SELECT stage_id FROM workflow_stages WHERE stage_name = 'Order Intake'`
    );
    if (stageResult.rows.length > 0) {
      const stageId = stageResult.rows[0].stage_id;
      await client.query(
        `INSERT INTO workflow_history (order_id, stage_id, changed_by, notes)
         VALUES ($1, $2, $3, $4)`,
        [order.order_id, stageId, userId, 'Order created and entered intake stage']
      );
      await client.query(
        `INSERT INTO order_status (order_id, stage_id, updated_by) VALUES ($1, $2, $3)`,
        [order.order_id, stageId, userId]
      );
    }

    await client.query('COMMIT');

    await logAudit({
      entityType: 'orders',
      entityId: order.order_id,
      actionType: 'CREATE',
      performedBy: userId,
      description: `Order #${order.order_id} created`,
    });

    return order;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

const updateOrder = async (id, updates, userId) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const result = await client.query(
      `UPDATE orders SET
         order_details = COALESCE($1, order_details),
         order_type = COALESCE($2, order_type),
         responsible_department = COALESCE($3, responsible_department),
         vendor_id = COALESCE($4, vendor_id),
         location_id = COALESCE($5, location_id)
       WHERE order_id = $6 AND current_status != 'Cancelled'
       RETURNING *`,
      [updates.order_details, updates.order_type, updates.responsible_department,
       updates.vendor_id, updates.location_id, id]
    );
    if (result.rows.length === 0) throw { status: 404, message: 'Order not found or already cancelled' };

    // Log workflow history for the update
    const currentStage = await client.query(
      `SELECT stage_id FROM order_status WHERE order_id = $1 ORDER BY updated_at DESC LIMIT 1`, [id]
    );
    if (currentStage.rows.length > 0) {
      await client.query(
        `INSERT INTO workflow_history (order_id, stage_id, changed_by, notes)
         VALUES ($1, $2, $3, $4)`,
        [id, currentStage.rows[0].stage_id, userId, `Order details updated by ${userId}`]
      );
    }

    await client.query('COMMIT');

    await logAudit({
      entityType: 'orders',
      entityId: id,
      actionType: 'UPDATE',
      performedBy: userId,
      description: `Order #${id} updated`,
    });

    return result.rows[0];
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

const cancelOrder = async (id, userId) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await client.query(
      `UPDATE orders SET current_status = 'Cancelled'
       WHERE order_id = $1 AND current_status != 'Cancelled'
       RETURNING *`,
      [id]
    );
    if (result.rows.length === 0) throw { status: 404, message: 'Order not found or already cancelled' };

    const currentStage = await client.query(
      `SELECT stage_id FROM order_status WHERE order_id = $1 ORDER BY updated_at DESC LIMIT 1`, [id]
    );
    if (currentStage.rows.length > 0) {
      await client.query(
        `INSERT INTO workflow_history (order_id, stage_id, changed_by, notes)
         VALUES ($1, $2, $3, 'Order cancelled')`,
        [id, currentStage.rows[0].stage_id, userId]
      );
    }
    await client.query('COMMIT');

    await logAudit({
      entityType: 'orders',
      entityId: id,
      actionType: 'UPDATE',
      performedBy: userId,
      description: `Order #${id} cancelled`,
    });

    return result.rows[0];
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

const completeOrder = async (id, userId) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await client.query(
      `UPDATE orders SET current_status = 'Completed'
       WHERE order_id = $1 AND current_status != 'Cancelled'
       RETURNING *`,
      [id]
    );
    if (result.rows.length === 0) throw { status: 404, message: 'Order not found or already cancelled/completed' };

    const currentStage = await client.query(
      `SELECT stage_id FROM order_status WHERE order_id = $1 ORDER BY updated_at DESC LIMIT 1`, [id]
    );
    if (currentStage.rows.length > 0) {
      await client.query(
        `INSERT INTO workflow_history (order_id, stage_id, changed_by, notes)
         VALUES ($1, $2, $3, 'Order successfully completed')`,
        [id, currentStage.rows[0].stage_id, userId]
      );
    }
    await client.query('COMMIT');

    await logAudit({
      entityType: 'orders',
      entityId: id,
      actionType: 'UPDATE',
      performedBy: userId,
      description: `Order #${id} marked as Completed`,
    });

    return result.rows[0];
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

module.exports = { getOrders, getOrderById, createOrder, updateOrder, cancelOrder, completeOrder };
