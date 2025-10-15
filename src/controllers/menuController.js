const MenuService = require('../services/MenuService');

/**
 * @route   GET /api/menu-items
 * @desc    Obtenir tous les plats avec filtres
 * @access  Public
 */
const getAllMenuItems = async (req, res, next) => {
  try {
    const result = await MenuService.getAllMenuItems(req.query);

    res.status(200).json({
      success: true,
      data: result.menuItems,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/menu-items/:id
 * @desc    Obtenir un plat par ID
 * @access  Public
 */
const getMenuItemById = async (req, res, next) => {
  try {
    const menuItem = await MenuService.getMenuItemById(req.params.id);

    res.status(200).json({
      success: true,
      data: {
        menuItem,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/menu-items/search
 * @desc    Rechercher des plats
 * @access  Public
 */
const searchMenuItems = async (req, res, next) => {
  try {
    const { q } = req.query;

    if (!q) {
      return res.status(400).json({
        success: false,
        message: 'Le paramètre de recherche "q" est requis',
      });
    }

    const menuItems = await MenuService.searchMenuItems(q, req.query);

    res.status(200).json({
      success: true,
      data: {
        menuItems,
        count: menuItems.length,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/menu-items/popular
 * @desc    Obtenir les plats populaires
 * @access  Public
 */
const getPopularMenuItems = async (req, res, next) => {
  try {
    const { limit = 10, city } = req.query;
    const menuItems = await MenuService.getPopularMenuItems(
      parseInt(limit),
      city
    );

    res.status(200).json({
      success: true,
      data: {
        menuItems,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/menu-items/categories
 * @desc    Obtenir les catégories de plats
 * @access  Public
 */
const getCategories = async (req, res, next) => {
  try {
    const categories = await MenuService.getCategories();

    res.status(200).json({
      success: true,
      data: {
        categories,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllMenuItems,
  getMenuItemById,
  searchMenuItems,
  getPopularMenuItems,
  getCategories,
};



