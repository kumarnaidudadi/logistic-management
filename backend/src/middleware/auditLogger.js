const pool = require('../config/db');

/**
 * Middleware that logs every successful POST/PUT/DELETE into audit_log.
 * Attach req.auditInfo = { entityType, entityId, description } 
 * in the controller before calling next(), OR call logAudit() directly.
 */
const auditLogger = (entityType) => {
  return async (req, res, next) => {
    const originalJson = res.json.bind(res);

    res.json = async function (data) {
      // Only log on successful mutating requests
      if (['POST', 'PUT', 'DELETE', 'PATCH'].includes(req.method) && res.statusCode < 400) {
        try {
          const entityId =
            req.auditEntityId ||
            (data && (data.id || data.order_id || data.shipment_id ||
              data.invoice_id || data.payment_id || data.user_id ||
              data.vendor_id || data.location_id || data.audit_id)) ||
            (req.params && (req.params.id || 0)) ||
            0;

          const actionType =
            req.method === 'POST' ? 'CREATE' :
            req.method === 'PUT' || req.method === 'PATCH' ? 'UPDATE' :
            'DELETE';

          const description =
            req.auditDescription ||
            `${actionType} on ${entityType} by ${req.user ? req.user.name : 'system'}`;

          await pool.query(
            `INSERT INTO audit_log (entity_type, entity_id, action_type, performed_by, description)
             VALUES ($1, $2, $3, $4, $5)`,
            [entityType, entityId, actionType, req.user ? req.user.userId : null, description]
          );
        } catch (auditErr) {
          console.error('Audit log error:', auditErr.message);
        }
      }
      return originalJson(data);
    };

    next();
  };
};

/**
 * Direct audit log function — call from service or controller
 */
const logAudit = async ({ entityType, entityId, actionType, performedBy, description }) => {
  try {
    await pool.query(
      `INSERT INTO audit_log (entity_type, entity_id, action_type, performed_by, description)
       VALUES ($1, $2, $3, $4, $5)`,
      [entityType, entityId, actionType, performedBy, description]
    );
  } catch (err) {
    console.error('Direct audit log error:', err.message);
  }
};

module.exports = { auditLogger, logAudit };
