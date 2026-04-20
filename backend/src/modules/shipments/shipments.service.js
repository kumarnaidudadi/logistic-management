const pool = require('../../config/db');
const { logAudit } = require('../../middleware/auditLogger');

const getShipments = async (filters) => {
  let query = `
    SELECT s.*, o.order_details, o.current_status AS order_status,
           o.order_type, v.vendor_name, l.location_name
    FROM shipments s
    JOIN orders o ON s.order_id = o.order_id
    LEFT JOIN vendors v ON o.vendor_id = v.vendor_id
    LEFT JOIN locations l ON o.location_id = l.location_id
    WHERE 1=1
  `;
  const params = [];
  let idx = 1;

  if (filters.status) {
    query += ` AND s.shipment_status = $${idx++}`;
    params.push(filters.status);
  }
  query += ' ORDER BY s.created_at DESC';
  const result = await pool.query(query, params);
  return result.rows;
};

const getShipmentById = async (id) => {
  const result = await pool.query(
    `SELECT s.*, o.order_details, o.order_type, o.current_status AS order_status,
            v.vendor_name, l.location_name
     FROM shipments s
     JOIN orders o ON s.order_id = o.order_id
     LEFT JOIN vendors v ON o.vendor_id = v.vendor_id
     LEFT JOIN locations l ON o.location_id = l.location_id
     WHERE s.shipment_id = $1`,
    [id]
  );
  if (result.rows.length === 0) throw { status: 404, message: 'Shipment not found' };
  return result.rows[0];
};

const createShipment = async ({ order_id, dispatch_date, delivery_date }, userId) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const orderCheck = await client.query('SELECT * FROM orders WHERE order_id = $1', [order_id]);
    if (orderCheck.rows.length === 0) throw { status: 404, message: 'Order not found' };

    const result = await client.query(
      `INSERT INTO shipments (order_id, dispatch_date, delivery_date, shipment_status)
       VALUES ($1, $2, $3, 'Pending')
       RETURNING *`,
      [order_id, dispatch_date, delivery_date]
    );

    // Update order status
    await client.query(
      `UPDATE orders SET current_status = 'Processing' WHERE order_id = $1`,
      [order_id]
    );

    await client.query('COMMIT');

    await logAudit({
      entityType: 'shipments',
      entityId: result.rows[0].shipment_id,
      actionType: 'CREATE',
      performedBy: userId,
      description: `Shipment #${result.rows[0].shipment_id} created for Order #${order_id}`,
    });

    return result.rows[0];
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

const updateShipment = async (id, { shipment_status, dispatch_date, delivery_date }, userId) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const result = await client.query(
      `UPDATE shipments SET
         shipment_status = COALESCE($1, shipment_status),
         dispatch_date = COALESCE($2, dispatch_date),
         delivery_date = COALESCE($3, delivery_date)
       WHERE shipment_id = $4
       RETURNING *`,
      [shipment_status, dispatch_date, delivery_date, id]
    );
    if (result.rows.length === 0) throw { status: 404, message: 'Shipment not found' };

    const shipment = result.rows[0];

    // Sync order status
    if (shipment_status === 'Delivered') {
      await client.query(
        `UPDATE orders SET current_status = 'Delivered' WHERE order_id = $1`,
        [shipment.order_id]
      );
    } else if (shipment_status === 'InTransit') {
      await client.query(
        `UPDATE orders SET current_status = 'InTransit' WHERE order_id = $1`,
        [shipment.order_id]
      );
    } else if (shipment_status === 'Dispatched') {
      await client.query(
        `UPDATE orders SET current_status = 'Dispatched' WHERE order_id = $1`,
        [shipment.order_id]
      );
    }

    await client.query('COMMIT');

    await logAudit({
      entityType: 'shipments',
      entityId: id,
      actionType: 'UPDATE',
      performedBy: userId,
      description: `Shipment #${id} status updated to ${shipment_status}`,
    });

    return shipment;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

module.exports = { getShipments, getShipmentById, createShipment, updateShipment };
