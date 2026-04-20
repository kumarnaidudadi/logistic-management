const auditService = require('./audit.service');

const getAuditLogs = async (req, res, next) => {
  try { res.json(await auditService.getAuditLogs(req.query)); } catch (err) { next(err); }
};

const getEntityAuditLogs = async (req, res, next) => {
  try {
    res.json(await auditService.getEntityAuditLogs(req.params.entityType, req.params.entityId));
  } catch (err) { next(err); }
};

module.exports = { getAuditLogs, getEntityAuditLogs };
