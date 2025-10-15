const { Order, OrderItem, User, Restaurant, MenuItem, Payment } = require('../models');
const CartService = require('./CartService');
const { generateOrderNumber, calculateLoyaltyPoints } = require('../utils/helpers');
const logger = require('../utils/logger');

class OrderService {
  /**
   * Créer une nouvelle commande à partir du panier
   */
  static async createOrder(userId, orderData) {
    try {
      // Valider et récupérer le panier
      await CartService.validateCart(userId);
      const cart = await CartService.getCart(userId);

      if (cart.items.length === 0) {
        throw new Error('Votre panier est vide');
      }

      const {
        deliveryAddress,
        paymentMethod,
        notes,
        scheduledDeliveryTime,
        loyaltyPointsToUse = 0,
      } = orderData;

      // Vérifier l'utilisateur
      const user = await User.findByPk(userId);
      if (!user) {
        throw new Error('Utilisateur non trouvé');
      }

      // Vérifier les points de fidélité
      if (loyaltyPointsToUse > user.loyaltyPoints) {
        throw new Error('Points de fidélité insuffisants');
      }

      // Calculer les montants
      const subtotal = cart.subtotal;
      const deliveryFee = cart.deliveryFee;
      const discount = loyaltyPointsToUse; // 1 point = 1 FCFA
      const total = subtotal + deliveryFee - discount;

      // Générer un numéro de commande
      const orderNumber = generateOrderNumber();

      // Calculer les points de fidélité gagnés
      const loyaltyPointsEarned = calculateLoyaltyPoints(total);

      // Créer la commande
      const order = await Order.create({
        orderNumber,
        userId,
        restaurantId: cart.restaurantId,
        status: 'pending',
        paymentStatus: 'pending',
        paymentMethod,
        subtotal,
        deliveryFee,
        discount,
        total,
        deliveryAddress,
        notes,
        scheduledDeliveryTime,
        loyaltyPointsEarned,
        loyaltyPointsUsed: loyaltyPointsToUse,
      });

      // Créer les items de commande
      const orderItems = await Promise.all(
        cart.items.map((item) =>
          OrderItem.create({
            orderId: order.id,
            menuItemId: item.menuItemId,
            name: item.name,
            quantity: item.quantity,
            unitPrice: item.price,
            totalPrice: item.price * item.quantity,
            specialInstructions: item.specialInstructions,
          })
        )
      );

      // Mettre à jour les points de fidélité de l'utilisateur
      if (loyaltyPointsToUse > 0) {
        await user.update({
          loyaltyPoints: user.loyaltyPoints - loyaltyPointsToUse,
        });
      }

      // Vider le panier
      await CartService.clearCart(userId);

      logger.info(`Order created: ${orderNumber} for user ${userId}`);

      // Retourner la commande complète avec info pour paiement
      const orderDetails = await this.getOrderById(order.id, userId);
      
      return {
        ...orderDetails.toJSON(),
        nextStep: paymentMethod === 'cash' ? 'confirmation' : 'payment',
        paymentRequired: paymentMethod !== 'cash',
      };
    } catch (error) {
      logger.error('Create order error:', error);
      throw error;
    }
  }

  /**
   * Obtenir une commande par ID
   */
  static async getOrderById(orderId, userId = null) {
    try {
      const whereClause = { id: orderId };
      if (userId) {
        whereClause.userId = userId;
      }

      const order = await Order.findOne({
        where: whereClause,
        include: [
          {
            model: User,
            as: 'user',
            attributes: ['id', 'firstName', 'lastName', 'phone', 'email'],
          },
          {
            model: Restaurant,
            as: 'restaurant',
            attributes: ['id', 'name', 'phone', 'address', 'city'],
          },
          {
            model: User,
            as: 'deliveryPerson',
            attributes: ['id', 'firstName', 'lastName', 'phone'],
            required: false,
          },
          {
            model: OrderItem,
            as: 'items',
          },
          {
            model: Payment,
            as: 'payment',
            required: false,
          },
        ],
      });

      if (!order) {
        throw new Error('Commande non trouvée');
      }

      return order;
    } catch (error) {
      logger.error('Get order by ID error:', error);
      throw error;
    }
  }

  /**
   * Obtenir l'historique des commandes d'un utilisateur
   */
  static async getUserOrders(userId, filters = {}) {
    try {
      const { page = 1, limit = 10, status } = filters;
      const offset = (page - 1) * limit;

      const whereClause = { userId };
      if (status) {
        whereClause.status = status;
      }

      const { count, rows: orders } = await Order.findAndCountAll({
        where: whereClause,
        include: [
          {
            model: Restaurant,
            as: 'restaurant',
            attributes: ['id', 'name', 'logo'],
          },
          {
            model: OrderItem,
            as: 'items',
          },
          {
            model: Payment,
            as: 'payment',
            attributes: ['status', 'method'],
            required: false,
          },
        ],
        order: [['createdAt', 'DESC']],
        limit: parseInt(limit),
        offset,
      });

      return {
        orders,
        pagination: {
          total: count,
          page: parseInt(page),
          limit: parseInt(limit),
          totalPages: Math.ceil(count / limit),
        },
      };
    } catch (error) {
      logger.error('Get user orders error:', error);
      throw error;
    }
  }

  /**
   * Annuler une commande
   */
  static async cancelOrder(orderId, userId, reason = '') {
    try {
      const order = await Order.findOne({
        where: { id: orderId, userId },
      });

      if (!order) {
        throw new Error('Commande non trouvée');
      }

      // Vérifier si la commande peut être annulée
      const cancellableStatuses = ['pending', 'confirmed', 'preparing'];
      if (!cancellableStatuses.includes(order.status)) {
        throw new Error('Cette commande ne peut plus être annulée');
      }

      // Annuler la commande
      await order.update({
        status: 'cancelled',
        cancellationReason: reason,
      });

      // Rembourser les points de fidélité utilisés
      if (order.loyaltyPointsUsed > 0) {
        const user = await User.findByPk(userId);
        await user.update({
          loyaltyPoints: user.loyaltyPoints + order.loyaltyPointsUsed,
        });
      }

      logger.info(`Order cancelled: ${order.orderNumber} by user ${userId}`);

      return await this.getOrderById(orderId, userId);
    } catch (error) {
      logger.error('Cancel order error:', error);
      throw error;
    }
  }

  /**
   * Noter et commenter une commande
   */
  static async reviewOrder(orderId, userId, rating, review = '') {
    try {
      const order = await Order.findOne({
        where: { id: orderId, userId },
      });

      if (!order) {
        throw new Error('Commande non trouvée');
      }

      if (order.status !== 'delivered' && order.status !== 'completed') {
        throw new Error('Vous ne pouvez noter que les commandes livrées');
      }

      if (order.rating) {
        throw new Error('Vous avez déjà noté cette commande');
      }

      // Mettre à jour la commande
      await order.update({
        rating,
        review,
        status: 'completed',
      });

      // Mettre à jour la note du restaurant
      const restaurant = await Restaurant.findByPk(order.restaurantId);
      const newTotalReviews = restaurant.totalReviews + 1;
      const newRating =
        (restaurant.rating * restaurant.totalReviews + rating) / newTotalReviews;

      await restaurant.update({
        rating: newRating.toFixed(2),
        totalReviews: newTotalReviews,
      });

      // Ajouter les points de fidélité gagnés
      if (order.loyaltyPointsEarned > 0) {
        const user = await User.findByPk(userId);
        await user.update({
          loyaltyPoints: user.loyaltyPoints + order.loyaltyPointsEarned,
        });
      }

      logger.info(`Order reviewed: ${order.orderNumber} - Rating: ${rating}/5`);

      return await this.getOrderById(orderId, userId);
    } catch (error) {
      logger.error('Review order error:', error);
      throw error;
    }
  }

  /**
   * Mettre à jour le statut d'une commande (Admin/Delivery)
   */
  static async updateOrderStatus(orderId, status, userId = null, role = null, io = null) {
    try {
      const order = await Order.findByPk(orderId);

      if (!order) {
        throw new Error('Commande non trouvée');
      }

      const validStatuses = [
        'pending',
        'confirmed',
        'preparing',
        'ready',
        'delivering',
        'delivered',
        'completed',
        'cancelled',
      ];

      if (!validStatuses.includes(status)) {
        throw new Error('Statut invalide');
      }

      const updateData = { status };

      // Si la commande passe à "delivered", enregistrer l'heure
      if (status === 'delivered') {
        updateData.actualDeliveryTime = new Date();
      }

      // Si passe à "delivering", estimer le temps de livraison
      if (status === 'delivering' && !order.estimatedDeliveryTime) {
        updateData.estimatedDeliveryTime = new Date(Date.now() + 30 * 60 * 1000); // +30 min
      }

      await order.update(updateData);

      logger.info(`Order status updated: ${order.orderNumber} → ${status}`);

      // Émettre un événement Socket.io pour le tracking temps réel
      if (io) {
        const trackingNamespace = io.of('/tracking');
        trackingNamespace.to(`order_${orderId}`).emit('orderStatusUpdate', {
          orderId,
          status,
          timestamp: new Date().toISOString(),
        });
      }

      return await this.getOrderById(orderId);
    } catch (error) {
      logger.error('Update order status error:', error);
      throw error;
    }
  }

  /**
   * Assigner un livreur à une commande
   */
  static async assignDeliveryPerson(orderId, deliveryPersonId) {
    try {
      const order = await Order.findByPk(orderId);

      if (!order) {
        throw new Error('Commande non trouvée');
      }

      const deliveryPerson = await User.findOne({
        where: { id: deliveryPersonId, role: 'delivery_person' },
      });

      if (!deliveryPerson) {
        throw new Error('Livreur non trouvé');
      }

      await order.update({
        deliveryPersonId,
        status: 'ready',
      });

      logger.info(`Delivery person assigned: ${deliveryPerson.firstName} to order ${order.orderNumber}`);

      return await this.getOrderById(orderId);
    } catch (error) {
      logger.error('Assign delivery person error:', error);
      throw error;
    }
  }

  /**
   * Recommander une commande précédente
   */
  static async reorder(orderId, userId) {
    try {
      const previousOrder = await Order.findOne({
        where: { id: orderId, userId },
        include: [{ model: OrderItem, as: 'items' }],
      });

      if (!previousOrder) {
        throw new Error('Commande précédente non trouvée');
      }

      // Vider le panier actuel
      await CartService.clearCart(userId);

      // Ajouter tous les articles au panier
      for (const item of previousOrder.items) {
        await CartService.addToCart(
          userId,
          item.menuItemId,
          item.quantity,
          item.specialInstructions
        );
      }

      logger.info(`Reorder: ${previousOrder.orderNumber} for user ${userId}`);

      return await CartService.getCart(userId);
    } catch (error) {
      logger.error('Reorder error:', error);
      throw error;
    }
  }

  /**
   * Obtenir les statistiques des commandes d'un utilisateur
   */
  static async getUserOrderStats(userId) {
    try {
      const totalOrders = await Order.count({ where: { userId } });
      
      const completedOrders = await Order.count({
        where: { userId, status: 'completed' },
      });

      const totalSpent = await Order.sum('total', {
        where: { userId, status: ['delivered', 'completed'] },
      });

      const averageOrderValue = totalSpent / (completedOrders || 1);

      return {
        totalOrders,
        completedOrders,
        totalSpent: totalSpent || 0,
        averageOrderValue: Math.round(averageOrderValue) || 0,
      };
    } catch (error) {
      logger.error('Get user order stats error:', error);
      throw error;
    }
  }
}

module.exports = OrderService;

