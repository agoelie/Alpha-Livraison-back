const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { authenticate } = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const {
  createOrderSchema,
  reviewOrderSchema,
  cancelOrderSchema,
} = require('../utils/validators');

// Toutes les routes nécessitent une authentification
router.use(authenticate);

router.get('/stats', orderController.getOrderStats);
router.post('/', validate(createOrderSchema), orderController.createOrder);
router.get('/', orderController.getUserOrders);
router.get('/:id', orderController.getOrderById);
router.put('/:id/cancel', validate(cancelOrderSchema), orderController.cancelOrder);
router.post('/:id/review', validate(reviewOrderSchema), orderController.reviewOrder);
router.post('/:id/reorder', orderController.reorder);

module.exports = router;
