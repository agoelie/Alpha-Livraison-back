const OrderService = require('../services/OrderService');

/**
 * @route   POST /api/orders
 * @desc    Créer une nouvelle commande
 * @access  Private
 */
const createOrder = async (req, res, next) => {
  try {
    const order = await OrderService.createOrder(req.userId, req.body);

    res.status(201).json({
      success: true,
      message: 'Commande créée avec succès',
      data: {
        order,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/orders
 * @desc    Obtenir l'historique des commandes
 * @access  Private
 */
const getUserOrders = async (req, res, next) => {
  try {
    const result = await OrderService.getUserOrders(req.userId, req.query);

    res.status(200).json({
      success: true,
      data: result.orders,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/orders/:id
 * @desc    Obtenir le détail d'une commande
 * @access  Private
 */
const getOrderById = async (req, res, next) => {
  try {
    const order = await OrderService.getOrderById(req.params.id, req.userId);

    res.status(200).json({
      success: true,
      data: {
        order,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PUT /api/orders/:id/cancel
 * @desc    Annuler une commande
 * @access  Private
 */
const cancelOrder = async (req, res, next) => {
  try {
    const { reason = '' } = req.body;
    const order = await OrderService.cancelOrder(
      req.params.id,
      req.userId,
      reason
    );

    res.status(200).json({
      success: true,
      message: 'Commande annulée avec succès',
      data: {
        order,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/orders/:id/review
 * @desc    Noter et commenter une commande
 * @access  Private
 */
const reviewOrder = async (req, res, next) => {
  try {
    const { rating, review = '' } = req.body;

    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: 'La note doit être entre 1 et 5',
      });
    }

    const order = await OrderService.reviewOrder(
      req.params.id,
      req.userId,
      rating,
      review
    );

    res.status(200).json({
      success: true,
      message: 'Merci pour votre avis !',
      data: {
        order,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/orders/:id/reorder
 * @desc    Recommander une commande précédente
 * @access  Private
 */
const reorder = async (req, res, next) => {
  try {
    const cart = await OrderService.reorder(req.params.id, req.userId);

    res.status(200).json({
      success: true,
      message: 'Articles ajoutés au panier',
      data: cart,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/orders/stats
 * @desc    Obtenir les statistiques des commandes
 * @access  Private
 */
const getOrderStats = async (req, res, next) => {
  try {
    const stats = await OrderService.getUserOrderStats(req.userId);

    res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createOrder,
  getUserOrders,
  getOrderById,
  cancelOrder,
  reviewOrder,
  reorder,
  getOrderStats,
};

