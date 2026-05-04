const express = require('express');
const router = express.Router();
const { signup, login, logout, refreshToken, me, forgotPassword, verifyOTP, resetPassword } = require('../controllers/authController');
const { verifyAccessToken } = require('../middleware/authMiddleware');
const { apiLimiter } = require('../middleware/rateLimiter');

router.post('/signup', apiLimiter, signup);
router.post('/login', apiLimiter, login);
router.post('/logout', logout);
router.post('/refresh', refreshToken);
router.get('/me', verifyAccessToken, me);

router.post('/forgot-password', apiLimiter, forgotPassword);
router.post('/verify-otp', apiLimiter, verifyOTP);
router.post('/reset-password', apiLimiter, resetPassword);

module.exports = router;
