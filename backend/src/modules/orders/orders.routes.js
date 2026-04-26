const express = require('express');
const router = express.Router();
const controller = require('./orders.controller');
const authenticate = require('../../middleware/authenticate');
const authorize = require('../../middleware/authorize');

const ALL_ROLES = ['Admin', 'Operations', 'Warehouse', 'Transport', 'Finance', 'Sales', 'Management'];
const OPS_ROLES = ['Admin', 'Operations'];
const EDIT_ROLES = ['Admin', 'Operations', 'Warehouse', 'Transport'];

router.use(authenticate);

router.get('/', authorize(ALL_ROLES), controller.getOrders);
router.get('/:id', authorize(ALL_ROLES), controller.getOrderById);
router.post('/', authorize(OPS_ROLES), controller.createOrder);
router.put('/:id', authorize(EDIT_ROLES), controller.updateOrder);
router.put('/:id/cancel', authorize(OPS_ROLES), controller.cancelOrder);
router.put('/:id/complete', authorize(['Admin', 'Finance']), controller.completeOrder);

module.exports = router;
