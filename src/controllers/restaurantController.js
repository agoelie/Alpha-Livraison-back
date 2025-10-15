const RestaurantService = require('../services/RestaurantService');

/**
 * @route   GET /api/restaurants
 * @desc    Obtenir tous les restaurants avec filtres et pagination
 * @access  Public
 */
const getAllRestaurants = async (req, res, next) => {
  try {
    const result = await RestaurantService.getAllRestaurants(req.query);

    res.status(200).json({
      success: true,
      data: result.restaurants,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/restaurants/:id
 * @desc    Obtenir un restaurant par ID
 * @access  Public
 */
const getRestaurantById = async (req, res, next) => {
  try {
    const restaurant = await RestaurantService.getRestaurantById(req.params.id);

    res.status(200).json({
      success: true,
      data: {
        restaurant,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/restaurants/:id/menu
 * @desc    Obtenir le menu d'un restaurant
 * @access  Public
 */
const getRestaurantMenu = async (req, res, next) => {
  try {
    const result = await RestaurantService.getRestaurantMenu(
      req.params.id,
      req.query
    );

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/restaurants/search
 * @desc    Rechercher des restaurants
 * @access  Public
 */
const searchRestaurants = async (req, res, next) => {
  try {
    const { q } = req.query;

    if (!q) {
      return res.status(400).json({
        success: false,
        message: 'Le paramètre de recherche "q" est requis',
      });
    }

    const restaurants = await RestaurantService.searchRestaurants(q, req.query);

    res.status(200).json({
      success: true,
      data: {
        restaurants,
        count: restaurants.length,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/restaurants/popular
 * @desc    Obtenir les restaurants populaires
 * @access  Public
 */
const getPopularRestaurants = async (req, res, next) => {
  try {
    const { limit = 10 } = req.query;
    const restaurants = await RestaurantService.getPopularRestaurants(
      parseInt(limit)
    );

    res.status(200).json({
      success: true,
      data: {
        restaurants,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/restaurants/cuisine-types
 * @desc    Obtenir les types de cuisine disponibles
 * @access  Public
 */
const getCuisineTypes = async (req, res, next) => {
  try {
    const cuisineTypes = await RestaurantService.getCuisineTypes();

    res.status(200).json({
      success: true,
      data: {
        cuisineTypes,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllRestaurants,
  getRestaurantById,
  getRestaurantMenu,
  searchRestaurants,
  getPopularRestaurants,
  getCuisineTypes,
};



