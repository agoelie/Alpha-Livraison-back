const { MenuItem, Restaurant } = require('../models');
const logger = require('../utils/logger');

// Stockage en mémoire du panier (en production, utiliser Redis)
const carts = new Map();

class CartService {
  /**
   * Obtenir le panier d'un utilisateur
   */
  static async getCart(userId) {
    try {
      const cart = carts.get(userId) || { items: [], restaurantId: null };

      // Enrichir avec les détails des plats
      if (cart.items.length > 0) {
        const enrichedItems = await Promise.all(
          cart.items.map(async (item) => {
            const menuItem = await MenuItem.findByPk(item.menuItemId, {
              include: [
                {
                  model: Restaurant,
                  as: 'restaurant',
                  attributes: ['id', 'name', 'deliveryFee', 'deliveryTime'],
                },
              ],
            });

            return {
              ...item,
              menuItem: menuItem || null,
            };
          })
        );

        cart.items = enrichedItems.filter((item) => item.menuItem !== null);
      }

      // Calculer les totaux
      const subtotal = cart.items.reduce(
        (sum, item) => sum + item.quantity * item.price,
        0
      );

      const deliveryFee =
        cart.items.length > 0 && cart.items[0].menuItem
          ? cart.items[0].menuItem.restaurant.deliveryFee
          : 0;

      const total = subtotal + deliveryFee;

      return {
        items: cart.items,
        restaurantId: cart.restaurantId,
        subtotal,
        deliveryFee,
        total,
        itemCount: cart.items.reduce((sum, item) => sum + item.quantity, 0),
      };
    } catch (error) {
      logger.error('Get cart error:', error);
      throw error;
    }
  }

  /**
   * Ajouter un article au panier
   */
  static async addToCart(userId, menuItemId, quantity = 1, specialInstructions = '') {
    try {
      // Vérifier que le plat existe
      const menuItem = await MenuItem.findByPk(menuItemId, {
        include: [
          {
            model: Restaurant,
            as: 'restaurant',
          },
        ],
      });

      if (!menuItem) {
        throw new Error('Plat non trouvé');
      }

      if (!menuItem.isAvailable) {
        throw new Error('Ce plat n\'est plus disponible');
      }

      if (!menuItem.restaurant.isActive || !menuItem.restaurant.isOpen) {
        throw new Error('Ce restaurant est actuellement fermé');
      }

      // Récupérer le panier actuel
      let cart = carts.get(userId) || { items: [], restaurantId: null };

      // Vérifier si le panier contient déjà des articles d'un autre restaurant
      if (cart.restaurantId && cart.restaurantId !== menuItem.restaurantId) {
        throw new Error(
          'Vous ne pouvez commander que dans un seul restaurant à la fois. Videz votre panier pour commander ailleurs.'
        );
      }

      // Vérifier si l'article existe déjà dans le panier
      const existingItemIndex = cart.items.findIndex(
        (item) => item.menuItemId === menuItemId
      );

      if (existingItemIndex !== -1) {
        // Mettre à jour la quantité
        cart.items[existingItemIndex].quantity += quantity;
        cart.items[existingItemIndex].specialInstructions =
          specialInstructions || cart.items[existingItemIndex].specialInstructions;
      } else {
        // Ajouter un nouvel article
        cart.items.push({
          menuItemId,
          name: menuItem.name,
          price: menuItem.price,
          quantity,
          specialInstructions,
          image: menuItem.image,
        });
        cart.restaurantId = menuItem.restaurantId;
      }

      // Sauvegarder le panier
      carts.set(userId, cart);

      logger.info(`Item added to cart: ${menuItem.name} x${quantity} for user ${userId}`);

      return await this.getCart(userId);
    } catch (error) {
      logger.error('Add to cart error:', error);
      throw error;
    }
  }

  /**
   * Mettre à jour la quantité d'un article
   */
  static async updateCartItem(userId, menuItemId, quantity) {
    try {
      const cart = carts.get(userId);

      if (!cart || cart.items.length === 0) {
        throw new Error('Votre panier est vide');
      }

      const itemIndex = cart.items.findIndex(
        (item) => item.menuItemId === menuItemId
      );

      if (itemIndex === -1) {
        throw new Error('Article non trouvé dans le panier');
      }

      if (quantity <= 0) {
        // Supprimer l'article si quantité <= 0
        cart.items.splice(itemIndex, 1);
        
        // Si le panier est vide, réinitialiser le restaurantId
        if (cart.items.length === 0) {
          cart.restaurantId = null;
        }
      } else {
        // Mettre à jour la quantité
        cart.items[itemIndex].quantity = quantity;
      }

      carts.set(userId, cart);

      logger.info(`Cart item updated: ${menuItemId} quantity=${quantity} for user ${userId}`);

      return await this.getCart(userId);
    } catch (error) {
      logger.error('Update cart item error:', error);
      throw error;
    }
  }

  /**
   * Retirer un article du panier
   */
  static async removeFromCart(userId, menuItemId) {
    try {
      return await this.updateCartItem(userId, menuItemId, 0);
    } catch (error) {
      logger.error('Remove from cart error:', error);
      throw error;
    }
  }

  /**
   * Vider le panier
   */
  static async clearCart(userId) {
    try {
      carts.delete(userId);
      
      logger.info(`Cart cleared for user ${userId}`);

      return {
        items: [],
        restaurantId: null,
        subtotal: 0,
        deliveryFee: 0,
        total: 0,
        itemCount: 0,
      };
    } catch (error) {
      logger.error('Clear cart error:', error);
      throw error;
    }
  }

  /**
   * Valider le panier avant de passer commande
   */
  static async validateCart(userId) {
    try {
      const cart = await this.getCart(userId);

      if (cart.items.length === 0) {
        throw new Error('Votre panier est vide');
      }

      // Vérifier que tous les articles sont toujours disponibles
      for (const item of cart.items) {
        const menuItem = await MenuItem.findByPk(item.menuItemId);

        if (!menuItem || !menuItem.isAvailable) {
          throw new Error(`Le plat "${item.name}" n'est plus disponible`);
        }

        // Vérifier que le prix n'a pas changé
        if (menuItem.price !== item.price) {
          throw new Error(
            `Le prix du plat "${item.name}" a changé. Veuillez mettre à jour votre panier.`
          );
        }
      }

      // Vérifier le montant minimum de commande
      if (cart.items.length > 0 && cart.items[0].menuItem) {
        const restaurant = cart.items[0].menuItem.restaurant;
        if (cart.subtotal < restaurant.minOrderAmount) {
          throw new Error(
            `Le montant minimum de commande pour ce restaurant est de ${restaurant.minOrderAmount} FCFA`
          );
        }
      }

      return true;
    } catch (error) {
      logger.error('Validate cart error:', error);
      throw error;
    }
  }
}

module.exports = CartService;

