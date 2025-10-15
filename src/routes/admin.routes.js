const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { authenticate, authorize } = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const {
  createRestaurantSchema,
  createMenuItemSchema,
} = require('../utils/validators');

// Toutes les routes admin nécessitent une authentification et le rôle admin
const adminAuth = [authenticate, authorize('admin', 'restaurant_manager')];

// Routes restaurants (Admin uniquement)
router.post('/restaurants', authenticate, authorize('admin'), validate(createRestaurantSchema), adminController.createRestaurant);
router.put('/restaurants/:id', authenticate, authorize('admin'), adminController.updateRestaurant);
router.delete('/restaurants/:id', authenticate, authorize('admin'), adminController.deleteRestaurant);

// Routes menu items (Admin et Restaurant Manager)
router.post('/menu-items', adminAuth, validate(createMenuItemSchema), adminController.createMenuItem);
router.put('/menu-items/:id', adminAuth, adminController.updateMenuItem);
router.delete('/menu-items/:id', adminAuth, adminController.deleteMenuItem);

// Routes orders (Admin uniquement)
router.get('/orders/dashboard', authenticate, authorize('admin'), adminController.getDashboard);
router.get('/orders', authenticate, authorize('admin'), adminController.getAllOrders);
router.put('/orders/:id/status', authenticate, authorize('admin'), adminController.updateOrderStatus);
router.put('/orders/:id/assign-delivery', authenticate, authorize('admin'), adminController.assignDeliveryPerson);

// Routes users (Admin uniquement)
router.get('/users', authenticate, authorize('admin'), adminController.getAllUsers);
router.get('/users/:id', authenticate, authorize('admin'), adminController.getUserById);
router.put('/users/:id', authenticate, authorize('admin'), adminController.updateUser);
router.delete('/users/:id', authenticate, authorize('admin'), adminController.deleteUser);
router.put('/users/:id/toggle-active', authenticate, authorize('admin'), adminController.toggleUserActive);
router.put('/users/:id/loyalty-points', authenticate, authorize('admin'), adminController.adjustLoyaltyPoints);

module.exports = router;
