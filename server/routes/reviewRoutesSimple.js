const express = require('express');
const router = express.Router();
const db = require('../config/db');

// Simple test route first
router.get('/test', (req, res) => {
  res.json({ message: 'Review routes working' });
});

module.exports = router;
