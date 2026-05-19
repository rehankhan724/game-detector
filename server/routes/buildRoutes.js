const express = require('express');
const router = express.Router();
const { saveBuild, getUserBuilds } = require('../controllers/buildController');
const { verifyAccessToken } = require('../middleware/authMiddleware');

router.post('/', verifyAccessToken, saveBuild);
router.get('/history', verifyAccessToken, getUserBuilds);

module.exports = router;
