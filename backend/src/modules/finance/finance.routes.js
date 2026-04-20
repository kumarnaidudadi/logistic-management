const express = require('express');
const router = express.Router();
const controller = require('./finance.controller');
const authenticate = require('../../middleware/authenticate');
const authorize = require('../../middleware/authorize');

const FINANCE_ROLES = ['Admin', 'Finance'];

router.use(authenticate);
router.use(authorize(FINANCE_ROLES));

router.get('/invoices', controller.getInvoices);
router.get('/invoices/:id', controller.getInvoiceById);
router.post('/invoices', controller.createInvoice);
router.put('/invoices/:id', controller.updateInvoice);
router.get('/payments', controller.getPayments);
router.post('/payments', controller.createPayment);

module.exports = router;
