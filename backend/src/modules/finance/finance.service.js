const pool = require('../../config/db');
const { logAudit } = require('../../middleware/auditLogger');

// ─── INVOICES ────────────────────────────────────────────────────────────────

const getInvoices = async (filters) => {
  let query = `
    SELECT i.*, s.order_id, s.shipment_status,
           o.order_details, o.order_type
    FROM invoices i
    JOIN shipments s ON i.shipment_id = s.shipment_id
    JOIN orders o ON s.order_id = o.order_id
    WHERE 1=1
  `;
  const params = [];
  let idx = 1;
  if (filters.status) {
    query += ` AND i.status = $${idx++}`;
    params.push(filters.status);
  }
  query += ' ORDER BY i.generated_date DESC';
  const result = await pool.query(query, params);
  return result.rows;
};

const getInvoiceById = async (id) => {
  const result = await pool.query(
    `SELECT i.*, s.order_id, s.shipment_status, o.order_details
     FROM invoices i
     JOIN shipments s ON i.shipment_id = s.shipment_id
     JOIN orders o ON s.order_id = o.order_id
     WHERE i.invoice_id = $1`,
    [id]
  );
  if (result.rows.length === 0) throw { status: 404, message: 'Invoice not found' };
  return result.rows[0];
};

const createInvoice = async ({ shipment_id, amount }, userId) => {
  if (amount < 0) {
    throw { status: 400, message: 'Amount must be non-negative' };
  }
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await client.query(
      `INSERT INTO invoices (shipment_id, amount, status)
       VALUES ($1, $2, 'Pending')
       RETURNING *`,
      [shipment_id, amount]
    );
    await client.query('COMMIT');

    await logAudit({
      entityType: 'invoices',
      entityId: result.rows[0].invoice_id,
      actionType: 'CREATE',
      performedBy: userId,
      description: `Invoice #${result.rows[0].invoice_id} created for Shipment #${shipment_id}, Amount: ₹${amount}`,
    });

    return result.rows[0];
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

const updateInvoice = async (id, { status }, userId) => {
  const result = await pool.query(
    `UPDATE invoices SET status = $1 WHERE invoice_id = $2 RETURNING *`,
    [status, id]
  );
  if (result.rows.length === 0) throw { status: 404, message: 'Invoice not found' };

  await logAudit({
    entityType: 'invoices',
    entityId: id,
    actionType: 'UPDATE',
    performedBy: userId,
    description: `Invoice #${id} status updated to ${status}`,
  });

  return result.rows[0];
};

// ─── PAYMENTS ────────────────────────────────────────────────────────────────

const getPayments = async (filters) => {
  let query = `
    SELECT p.*, i.amount AS invoice_amount, i.status AS invoice_status,
           i.shipment_id
    FROM payments p
    JOIN invoices i ON p.invoice_id = i.invoice_id
    WHERE 1=1
  `;
  const params = [];
  let idx = 1;
  if (filters.invoice_id) {
    query += ` AND p.invoice_id = $${idx++}`;
    params.push(filters.invoice_id);
  }
  query += ' ORDER BY p.payment_date DESC';
  const result = await pool.query(query, params);
  return result.rows;
};

const createPayment = async ({ invoice_id, payment_amount, payment_method }, userId) => {
  if (payment_amount < 0) {
    throw { status: 400, message: 'Payment amount must be non-negative' };
  }
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const invoiceCheck = await client.query('SELECT * FROM invoices WHERE invoice_id = $1', [invoice_id]);
    if (invoiceCheck.rows.length === 0) throw { status: 404, message: 'Invoice not found' };

    const result = await client.query(
      `INSERT INTO payments (invoice_id, payment_amount, payment_method, payment_status)
       VALUES ($1, $2, $3, 'Completed')
       RETURNING *`,
      [invoice_id, payment_amount, payment_method]
    );

    // Mark invoice as Paid
    await client.query(
      `UPDATE invoices SET status = 'Paid' WHERE invoice_id = $1`,
      [invoice_id]
    );

    await client.query('COMMIT');

    await logAudit({
      entityType: 'payments',
      entityId: result.rows[0].payment_id,
      actionType: 'CREATE',
      performedBy: userId,
      description: `Payment #${result.rows[0].payment_id} recorded for Invoice #${invoice_id}, Amount: ₹${payment_amount}`,
    });

    return result.rows[0];
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

module.exports = { getInvoices, getInvoiceById, createInvoice, updateInvoice, getPayments, createPayment };
