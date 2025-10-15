const CartService = require('../services/CartService');

/**
 * @route   GET /api/cart
 * @desc    Obtenir le panier de l'utilisateur
 * @access  Private
 */
const getCart = async (req, res, next) => {
  try {
    const cart = await CartService.getCart(req.userId);

    res.status(200).json({
      success: true,
      data: cart,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/cart/add
 * @desc    Ajouter un article au panier
 * @access  Private
 */
const addToCart = async (req, res, next) => {
  try {
    const { menuItemId, quantity = 1, specialInstructions = '' } = req.body;

    if (!menuItemId) {
      return res.status(400).json({
        success: false,
        message: 'L\'ID du plat est requis',
      });
    }

    const cart = await CartService.addToCart(
      req.userId,
      menuItemId,
      parseInt(quantity),
      specialInstructions
    );

    res.status(200).json({
      success: true,
      message: 'Article ajouté au panier',
      data: cart,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PUT /api/cart/update/:menuItemId
 * @desc    Mettre à jour la quantité d'un article
 * @access  Private
 */
const updateCartItem = async (req, res, next) => {
  try {
    const { menuItemId } = req.params;
    const { quantity } = req.body;

    if (quantity === undefined) {
      return res.status(400).json({
        success: false,
        message: 'La quantité est requise',
      });
    }

    const cart = await CartService.updateCartItem(
      req.userId,
      menuItemId,
      parseInt(quantity)
    );

    res.status(200).json({
      success: true,
      message: 'Panier mis à jour',
      data: cart,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   DELETE /api/cart/remove/:menuItemId
 * @desc    Retirer un article du panier
 * @access  Private
 */
const removeFromCart = async (req, res, next) => {
  try {
    const { menuItemId } = req.params;

    const cart = await CartService.removeFromCart(req.userId, menuItemId);

    res.status(200).json({
      success: true,
      message: 'Article retiré du panier',
      data: cart,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   DELETE /api/cart/clear
 * @desc    Vider le panier
 * @access  Private
 */
const clearCart = async (req, res, next) => {
  try {
    const cart = await CartService.clearCart(req.userId);

    res.status(200).json({
      success: true,
      message: 'Panier vidé',
      data: cart,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/cart/validate
 * @desc    Valider le panier avant de passer commande
 * @access  Private
 */
const validateCart = async (req, res, next) => {
  try {
    await CartService.validateCart(req.userId);
    const cart = await CartService.getCart(req.userId);

    res.status(200).json({
      success: true,
      message: 'Panier valide',
      data: cart,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart,
  validateCart,
};

