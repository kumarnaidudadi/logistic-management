const express = require('express');
const router = express.Router();
const controller = require('./reports.controller');
const authenticate = require('../../middleware/authenticate');
const authorize = require('../../middleware/authorize');

const REPORT_ROLES = ['Admin', 'Finance', 'Management'];

router.use(authenticate);
router.use(authorize(REPORT_ROLES));

router.get('/orders/excel', controller.exportOrdersExcel);
router.get('/orders/pdf', controller.exportOrdersPDF);
router.get('/finance/excel', controller.exportFinanceExcel);

module.exports = router;
