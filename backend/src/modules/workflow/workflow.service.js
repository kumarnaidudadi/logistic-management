const pool = require('../../config/db');
const { logAudit } = require('../../middleware/auditLogger');

const updateWorkflow = async ({ order_id, stage_id, notes }, userId) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Verify order exists
    const orderCheck = await client.query('SELECT * FROM orders WHERE order_id = $1', [order_id]);
    if (orderCheck.rows.length === 0) throw { status: 404, message: 'Order not found' };

    // Verify stage exists
    const stageCheck = await client.query('SELECT * FROM workflow_stages WHERE stage_id = $1', [stage_id]);
    if (stageCheck.rows.length === 0) throw { status: 404, message: 'Workflow stage not found' };

    const stage = stageCheck.rows[0];

    // Map stage name to order status
    const statusMap = {
      'Order Intake': 'Created',
      'Operations Review': 'Processing',
      'Warehouse Planning': 'Processing',
      'Transport Coordination': 'InTransit',
      'Finance Billing': 'Delivered',
    };
    const newStatus = statusMap[stage.stage_name] || 'Processing';

    // Update order status
    await client.query(
      `UPDATE orders SET current_status = $1 WHERE order_id = $2`,
      [newStatus, order_id]
    );

    // Insert workflow history
    await client.query(
      `INSERT INTO workflow_history (order_id, stage_id, changed_by, notes)
       VALUES ($1, $2, $3, $4)`,
      [order_id, stage_id, userId, notes || '']
    );

    // Upsert order_status
    await client.query(
      `INSERT INTO order_status (order_id, stage_id, updated_by)
       VALUES ($1, $2, $3)`,
      [order_id, stage_id, userId]
    );

    await client.query('COMMIT');

    await logAudit({
      entityType: 'orders',
      entityId: order_id,
      actionType: 'UPDATE',
      performedBy: userId,
      description: `Workflow advanced to stage "${stage.stage_name}" for Order #${order_id}`,
    });

    return { order_id, stage_id, stage_name: stage.stage_name, new_status: newStatus };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

const getWorkflowHistory = async (orderId) => {
  const result = await pool.query(
    `SELECT wh.history_id, wh.order_id, wh.change_timestamp, wh.notes,
            ws.stage_name, ws.description AS stage_description,
            u.name AS changed_by_name, u.user_id AS changed_by
     FROM workflow_history wh
     JOIN workflow_stages ws ON wh.stage_id = ws.stage_id
     LEFT JOIN users u ON wh.changed_by = u.user_id
     WHERE wh.order_id = $1
     ORDER BY wh.change_timestamp ASC`,
    [orderId]
  );
  return result.rows;
};

const getWorkflowStages = async () => {
  const result = await pool.query('SELECT * FROM workflow_stages ORDER BY stage_id');
  return result.rows;
};

module.exports = { updateWorkflow, getWorkflowHistory, getWorkflowStages };
