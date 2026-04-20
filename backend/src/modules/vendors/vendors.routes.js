const express = require('express');
const router = express.Router();
const controller = require('./vendors.controller');
const authenticate = require('../../middleware/authenticate');
const authorize = require('../../middleware/authorize');
const { auditLogger } = require('../../middleware/auditLogger');

router.use(authenticate);
router.use(authorize(['Admin', 'Operations']));

router.get('/', controller.getAll);
router.post('/', auditLogger('vendors'), controller.create);
router.put('/:id', auditLogger('vendors'), controller.update);
router.delete('/:id', auditLogger('vendors'), controller.remove);

module.exports = router;
