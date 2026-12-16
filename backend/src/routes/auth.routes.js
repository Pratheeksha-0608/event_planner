const express = require('express');
const L = require('../middleware/rateLimiter');
const auth = require('../middleware/auth.middleware');
const controller = require('../controllers/auth.controller');

const router = express.Router();

router.post('/register', L.registerAttemptLimiter, L.registerCreatedHourlyLimiter, L.registerCreatedDailyLimiter,controller.register);
router.post('/login',  L.loginIpLimiter, L.loginAccountLimiter, L.loginIpEmailLimiter,controller.login);
router.get('/me', auth,L.readUserLimiter,controller.me);
router.post('/logout', auth, controller.logout);

module.exports = router;
