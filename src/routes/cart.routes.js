const express = require('express');
const router = express.Router();
const cartController = require('../controllers/cartController');
const { authenticate } = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const { addToCartSchema } = require('../utils/validators');

// Toutes les routes du panier nécessitent une authentification
router.use(authenticate);

router.get('/', cartController.getCart);
router.post('/add', validate(addToCartSchema), cartController.addToCart);
router.post('/validate', cartController.validateCart);
router.put('/update/:menuItemId', cartController.updateCartItem);
router.delete('/remove/:menuItemId', cartController.removeFromCart);
router.delete('/clear', cartController.clearCart);

module.exports = router;
