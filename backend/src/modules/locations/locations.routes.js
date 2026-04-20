const express = require('express');
const router = express.Router();
const controller = require('./locations.controller');
const authenticate = require('../../middleware/authenticate');
const authorize = require('../../middleware/authorize');
const { auditLogger } = require('../../middleware/auditLogger');

router.use(authenticate);
router.use(authorize(['Admin', 'Operations']));

router.get('/', controller.getAll);
router.post('/', auditLogger('locations'), controller.create);
router.put('/:id', auditLogger('locations'), controller.update);
router.delete('/:id', auditLogger('locations'), controller.remove);

module.exports = router;
