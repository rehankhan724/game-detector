const express = require('express');
const router = express.Router();
const { verifyAccessToken } = require('../middleware/authMiddleware');
const paymentController = require('../controllers/paymentController');

// Route to create a new Razorpay order
router.post('/create-order', verifyAccessToken, paymentController.createOrder);

// Route to verify the payment signature
router.post('/verify', verifyAccessToken, paymentController.verifyPayment);

// Route to get payment history
router.get('/history', verifyAccessToken, paymentController.getUserTransactions);

// Route for demo payment
router.post('/demo', verifyAccessToken, paymentController.processDemoPayment);

router.post('/cancel', verifyAccessToken, paymentController.cancelPlan);

module.exports = router;
