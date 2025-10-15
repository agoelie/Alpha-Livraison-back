const express = require('express');
const router = express.Router();
const trackingController = require('../controllers/trackingController');
const { authenticate, authorize } = require('../middlewares/auth');

// Routes protégées
router.get('/:orderId', authenticate, trackingController.getTrackingInfo);
router.get('/eta/:orderId', authenticate, trackingController.getETA);

// Route livreur uniquement
router.post('/location', authenticate, authorize('delivery_person'), trackingController.updateDeliveryLocation);

module.exports = router;
