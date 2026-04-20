const express = require('express');
const router = express.Router();
const controller = require('./auth.controller');
const authenticate = require('../../middleware/authenticate');

router.post('/register', controller.register);
router.post('/login', controller.login);
router.post('/logout', authenticate, controller.logout);
router.get('/me', authenticate, controller.getMe);

module.exports = router;
