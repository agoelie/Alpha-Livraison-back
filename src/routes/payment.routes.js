const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');
const { authenticate, authorize } = require('../middlewares/auth');

// Routes publiques
router.post('/webhook', paymentController.handleWebhook);
router.get('/callback/:paymentId', paymentController.paymentCallback);
router.get('/methods', paymentController.getPaymentMethods);

// Routes protégées
router.post('/initiate', authenticate, paymentController.initiatePayment);
router.get('/verify/:paymentId', authenticate, paymentController.verifyPayment);
router.get('/history', authenticate, paymentController.getPaymentHistory);
router.post('/send-receipt', authenticate, paymentController.sendReceipt);

// Route de simulation (dev seulement)
router.post('/simulate/:paymentId', authenticate, paymentController.simulatePayment);

// Routes admin
router.post('/refund/:orderId', authenticate, authorize('admin'), paymentController.refundPayment);

module.exports = router;
