const express = require('express');
const router = express.Router();
const restaurantController = require('../controllers/restaurantController');
const { optionalAuth } = require('../middlewares/auth');

// Routes publiques avec authentification optionnelle
router.get('/popular', optionalAuth, restaurantController.getPopularRestaurants);
router.get('/cuisine-types', restaurantController.getCuisineTypes);
router.get('/search', restaurantController.searchRestaurants);
router.get('/:id/menu', restaurantController.getRestaurantMenu);
router.get('/:id', restaurantController.getRestaurantById);
router.get('/', optionalAuth, restaurantController.getAllRestaurants);

module.exports = router;
