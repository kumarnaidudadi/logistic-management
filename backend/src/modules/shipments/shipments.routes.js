const express = require('express');
const router = express.Router();
const controller = require('./shipments.controller');
const authenticate = require('../../middleware/authenticate');
const authorize = require('../../middleware/authorize');

// Roles that can manage (create/update) shipments
const MANAGE_ROLES = ['Admin', 'Warehouse', 'Transport'];
// Finance added for READ-ONLY — needed to populate invoice shipment dropdown
const READ_ROLES  = [...MANAGE_ROLES, 'Finance'];

router.use(authenticate);

router.get('/',    authorize(READ_ROLES),   controller.getShipments);
router.get('/:id', authorize(READ_ROLES),   controller.getShipmentById);
router.post('/',   authorize(MANAGE_ROLES), controller.createShipment);
router.put('/:id', authorize(MANAGE_ROLES), controller.updateShipment);

module.exports = router;
