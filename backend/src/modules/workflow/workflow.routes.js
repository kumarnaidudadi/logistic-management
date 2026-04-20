const express = require('express');
const router = express.Router();
const controller = require('./workflow.controller');
const authenticate = require('../../middleware/authenticate');
const authorize = require('../../middleware/authorize');

const UPDATE_ROLES = ['Admin', 'Operations', 'Warehouse', 'Transport'];
const READ_ROLES = ['Admin', 'Operations', 'Warehouse', 'Transport', 'Finance', 'Management'];

router.use(authenticate);

router.get('/stages', authorize(READ_ROLES), controller.getWorkflowStages);
router.post('/update', authorize(UPDATE_ROLES), controller.updateWorkflow);
router.get('/history/:orderId', authorize(READ_ROLES), controller.getWorkflowHistory);

module.exports = router;
