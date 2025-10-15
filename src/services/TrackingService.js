const { Order, User, Restaurant } = require('../models');
const { calculateDistance, calculateEstimatedDeliveryTime } = require('../utils/helpers');
const logger = require('../utils/logger');

class TrackingService {
  /**
   * Obtenir les informations de tracking d'une commande
   */
  static async getTrackingInfo(orderId, userId = null) {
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
            attributes: ['id', 'firstName', 'lastName', 'phone'],
          },
          {
            model: Restaurant,
            as: 'restaurant',
            attributes: ['id', 'name', 'address', 'city', 'latitude', 'longitude', 'phone'],
          },
          {
            model: User,
            as: 'deliveryPerson',
            attributes: ['id', 'firstName', 'lastName', 'phone'],
            required: false,
          },
        ],
      });

      if (!order) {
        throw new Error('Commande non trouvée');
      }

      // Calculer distance et ETA si on a les coordonnées
      let distance = null;
      let eta = null;
      let deliveryLocation = null;

      if (
        order.restaurant.latitude &&
        order.restaurant.longitude &&
        order.deliveryAddress.latitude &&
        order.deliveryAddress.longitude
      ) {
        distance = calculateDistance(
          order.restaurant.latitude,
          order.restaurant.longitude,
          order.deliveryAddress.latitude,
          order.deliveryAddress.longitude
        );

        // Si en livraison, estimer le temps restant
        if (order.status === 'delivering' && order.deliveryPerson) {
          // Position simulée du livreur (entre restaurant et client)
          const progress = 0.6; // 60% du trajet
          deliveryLocation = {
            latitude:
              order.restaurant.latitude +
              (order.deliveryAddress.latitude - order.restaurant.latitude) * progress,
            longitude:
              order.restaurant.longitude +
              (order.deliveryAddress.longitude - order.restaurant.longitude) * progress,
          };

          // ETA basé sur distance restante
          const remainingDistance = distance * (1 - progress);
          eta = calculateEstimatedDeliveryTime(remainingDistance, 0); // 0 car déjà préparé
        }
      }

      return {
        order: {
          id: order.id,
          orderNumber: order.orderNumber,
          status: order.status,
          paymentStatus: order.paymentStatus,
          total: order.total,
          createdAt: order.createdAt,
        },
        restaurant: {
          id: order.restaurant.id,
          name: order.restaurant.name,
          address: order.restaurant.address,
          city: order.restaurant.city,
          phone: order.restaurant.phone,
          location: {
            latitude: order.restaurant.latitude,
            longitude: order.restaurant.longitude,
          },
        },
        customer: {
          id: order.user.id,
          name: `${order.user.firstName} ${order.user.lastName}`,
          phone: order.user.phone,
        },
        deliveryAddress: order.deliveryAddress,
        deliveryPerson: order.deliveryPerson
          ? {
              id: order.deliveryPerson.id,
              name: `${order.deliveryPerson.firstName} ${order.deliveryPerson.lastName}`,
              phone: order.deliveryPerson.phone,
              currentLocation: deliveryLocation,
            }
          : null,
        tracking: {
          distance: distance ? `${distance} km` : null,
          eta: eta ? `${eta} min` : null,
          estimatedDeliveryTime: order.estimatedDeliveryTime,
          actualDeliveryTime: order.actualDeliveryTime,
        },
        timeline: this.getOrderTimeline(order),
      };
    } catch (error) {
      logger.error('Get tracking info error:', error);
      throw error;
    }
  }

  /**
   * Obtenir la timeline d'une commande
   */
  static getOrderTimeline(order) {
    const statusLabels = {
      pending: { label: 'Commande en attente', icon: '⏳', completed: false },
      confirmed: { label: 'Confirmée par le restaurant', icon: '✅', completed: false },
      preparing: { label: 'En préparation', icon: '👨‍🍳', completed: false },
      ready: { label: 'Prête pour livraison', icon: '📦', completed: false },
      delivering: { label: 'En cours de livraison', icon: '🛵', completed: false },
      delivered: { label: 'Livrée', icon: '✅', completed: false },
      completed: { label: 'Terminée', icon: '⭐', completed: false },
      cancelled: { label: 'Annulée', icon: '❌', completed: false },
    };

    const statusOrder = ['pending', 'confirmed', 'preparing', 'ready', 'delivering', 'delivered', 'completed'];
    const currentIndex = statusOrder.indexOf(order.status);

    const timeline = statusOrder.map((status, index) => {
      const stepInfo = statusLabels[status];
      
      return {
        status,
        label: stepInfo.label,
        icon: stepInfo.icon,
        completed: index <= currentIndex,
        active: index === currentIndex,
        timestamp: index <= currentIndex ? order.updatedAt : null,
      };
    });

    return timeline;
  }

  /**
   * Mettre à jour la position du livreur
   */
  static async updateDeliveryLocation(orderId, latitude, longitude, deliveryPersonId) {
    try {
      const order = await Order.findByPk(orderId);

      if (!order) {
        throw new Error('Commande non trouvée');
      }

      if (order.deliveryPersonId !== deliveryPersonId) {
        throw new Error('Vous n\'êtes pas le livreur assigné à cette commande');
      }

      logger.info(`Delivery location updated for order ${order.orderNumber}: ${latitude}, ${longitude}`);

      return {
        orderId: order.id,
        orderNumber: order.orderNumber,
        location: { latitude, longitude },
        timestamp: new Date(),
      };
    } catch (error) {
      logger.error('Update delivery location error:', error);
      throw error;
    }
  }

  /**
   * Calculer l'ETA (Estimated Time of Arrival)
   */
  static async calculateETA(orderId) {
    try {
      const order = await Order.findByPk(orderId, {
        include: [
          { model: Restaurant, as: 'restaurant' },
        ],
      });

      if (!order) {
        throw new Error('Commande non trouvée');
      }

      let eta = 45; // Défaut 45 minutes

      if (order.status === 'pending' || order.status === 'confirmed') {
        eta = 40; // En attente de préparation
      } else if (order.status === 'preparing') {
        eta = 30; // En préparation
      } else if (order.status === 'ready') {
        eta = 20; // Prêt, en attente du livreur
      } else if (order.status === 'delivering') {
        eta = 15; // En livraison
      } else if (order.status === 'delivered') {
        eta = 0; // Déjà livré
      }

      return {
        orderId: order.id,
        orderNumber: order.orderNumber,
        eta: `${eta} min`,
        etaMinutes: eta,
        estimatedArrival: new Date(Date.now() + eta * 60 * 1000),
      };
    } catch (error) {
      logger.error('Calculate ETA error:', error);
      throw error;
    }
  }
}

module.exports = TrackingService;

