const express = require('express');
const router = express.Router();
const controller = require('./users.controller');
const authenticate = require('../../middleware/authenticate');
const authorize = require('../../middleware/authorize');
const { auditLogger } = require('../../middleware/auditLogger');

router.use(authenticate);
router.use(authorize(['Admin']));

router.get('/', controller.getAllUsers);
router.get('/roles', controller.getRoles);
router.post('/', auditLogger('users'), controller.createUser);
router.put('/:id', auditLogger('users'), controller.updateUser);
router.delete('/:id', auditLogger('users'), controller.deleteUser);

module.exports = router;
