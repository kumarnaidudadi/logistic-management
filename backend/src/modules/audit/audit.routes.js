const express = require('express');
const router = express.Router();
const controller = require('./audit.controller');
const authenticate = require('../../middleware/authenticate');
const authorize = require('../../middleware/authorize');

const AUDIT_ROLES = ['Admin', 'Finance', 'Management'];

router.use(authenticate);
router.use(authorize(AUDIT_ROLES));

router.get('/', controller.getAuditLogs);
router.get('/:entityType/:entityId', controller.getEntityAuditLogs);

module.exports = router;
