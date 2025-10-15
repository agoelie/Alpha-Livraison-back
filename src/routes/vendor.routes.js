const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middlewares/auth');
const vendorController = require('../controllers/vendorController');

// Public submit
router.post('/vendors/requests', vendorController.submitVendorRequest);

// Public upload (placeholder)
router.post('/uploads/images', vendorController.uploadImage);

// Admin-only routes
router.get('/admin/vendors/requests', authenticate, authorize('admin'), vendorController.listVendorRequests);
router.post('/admin/vendors/requests/:id/approve', authenticate, authorize('admin'), vendorController.approveVendorRequest);
router.post('/admin/vendors/requests/:id/reject', authenticate, authorize('admin'), vendorController.rejectVendorRequest);

module.exports = router;


