const express = require('express');
const router = express.Router();
const menuController = require('../controllers/menuController');
const { optionalAuth } = require('../middlewares/auth');

// Routes publiques
router.get('/popular', optionalAuth, menuController.getPopularMenuItems);
router.get('/categories', menuController.getCategories);
router.get('/search', menuController.searchMenuItems);
router.get('/:id', menuController.getMenuItemById);
router.get('/', optionalAuth, menuController.getAllMenuItems);

module.exports = router;
