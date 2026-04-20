const express = require('express');
const router = express.Router();
const controller = require('./dashboard.controller');
const authenticate = require('../../middleware/authenticate');
const authorize = require('../../middleware/authorize');

const ALL_ROLES = ['Admin', 'Operations', 'Warehouse', 'Transport', 'Finance', 'Sales', 'Management'];

router.use(authenticate);
router.get('/summary', authorize(ALL_ROLES), controller.getSummary);

module.exports = router;
