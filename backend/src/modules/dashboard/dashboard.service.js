const pool = require('../../config/db');

const getSummary = async (roleName) => {
  const now = new Date();
  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - now.getDay());
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const [total, pending, delayed, completedWeek, completedMonth, recent, shipmentStats] = await Promise.all([
    pool.query('SELECT COUNT(*) FROM orders'),
    pool.query(`SELECT COUNT(*) FROM orders WHERE current_status NOT IN ('Delivered','Cancelled')`),
    pool.query(`SELECT COUNT(*) FROM orders WHERE current_status = 'Delayed'`),
    pool.query(
      `SELECT COUNT(*) FROM orders WHERE current_status = 'Delivered' AND created_date >= $1`,
      [startOfWeek.toISOString()]
    ),
    pool.query(
      `SELECT COUNT(*) FROM orders WHERE current_status = 'Delivered' AND created_date >= $1`,
      [startOfMonth.toISOString()]
    ),
    pool.query(
      `SELECT o.order_id, o.order_details, o.current_status, o.created_date,
              o.order_type, o.responsible_department,
              v.vendor_name, l.location_name
       FROM orders o
       LEFT JOIN vendors v ON o.vendor_id = v.vendor_id
       LEFT JOIN locations l ON o.location_id = l.location_id
       ORDER BY o.created_date DESC LIMIT 10`
    ),
    pool.query(
      `SELECT shipment_status, COUNT(*) AS count FROM shipments GROUP BY shipment_status`
    ),
  ]);

  const summary = {
    totalOrders: parseInt(total.rows[0].count),
    pendingOrders: parseInt(pending.rows[0].count),
    delayedOrders: parseInt(delayed.rows[0].count),
    completedThisWeek: parseInt(completedWeek.rows[0].count),
    completedThisMonth: parseInt(completedMonth.rows[0].count),
    recentOrders: recent.rows,
    shipmentsByStatus: shipmentStats.rows,
  };

  // Finance-specific data
  if (roleName === 'Finance' || roleName === 'Admin') {
    const [unpaid, revenue] = await Promise.all([
      pool.query(`SELECT COUNT(*) FROM invoices WHERE status != 'Paid'`),
      pool.query(
        `SELECT COALESCE(SUM(payment_amount), 0) AS total FROM payments
         WHERE payment_date >= $1`,
        [startOfMonth.toISOString().split('T')[0]]
      ),
    ]);
    summary.unpaidInvoices = parseInt(unpaid.rows[0].count);
    summary.revenueThisMonth = parseFloat(revenue.rows[0].total);
  }

  // Sales role: only aggregated, no detail
  if (roleName === 'Sales') {
    return {
      totalOrders: summary.totalOrders,
      pendingOrders: summary.pendingOrders,
      delayedOrders: summary.delayedOrders,
      completedThisMonth: summary.completedThisMonth,
    };
  }

  return summary;
};

module.exports = { getSummary };
