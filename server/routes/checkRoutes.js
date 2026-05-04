const express = require('express');
const router = express.Router();
const { checkGame, getHistory } = require('../controllers/checkController');
const { verifyAccessToken } = require('../middleware/authMiddleware');
const { apiLimiter } = require('../middleware/rateLimiter');

router.post('/', verifyAccessToken, apiLimiter, checkGame);
router.get('/history', verifyAccessToken, getHistory);

module.exports = router;
