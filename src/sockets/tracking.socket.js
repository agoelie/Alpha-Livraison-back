const logger = require('../utils/logger');
const TrackingService = require('../services/TrackingService');

module.exports = (io) => {
  // Namespace pour le tracking
  const trackingNamespace = io.of('/tracking');

  trackingNamespace.on('connection', (socket) => {
    logger.info(`🔌 New tracking connection: ${socket.id}`);

    // Rejoindre une room de commande spécifique
    socket.on('joinOrder', async (orderId) => {
      try {
        socket.join(`order_${orderId}`);
        logger.info(`Socket ${socket.id} joined order ${orderId}`);
        
        // Envoyer les infos initiales de tracking
        const trackingInfo = await TrackingService.getTrackingInfo(orderId);
        
        socket.emit('joined', {
          orderId,
          message: 'Successfully joined order tracking',
          trackingInfo,
        });
      } catch (error) {
        logger.error('Join order error:', error);
        socket.emit('error', { message: 'Impossible de rejoindre le tracking' });
      }
    });

    // Quitter une room de commande
    socket.on('leaveOrder', (orderId) => {
      socket.leave(`order_${orderId}`);
      logger.info(`Socket ${socket.id} left order ${orderId}`);
      socket.emit('left', { orderId });
    });

    // Mise à jour de la position du livreur (côté livreur)
    socket.on('updateDeliveryLocation', async ({ orderId, latitude, longitude }) => {
      try {
        // Calculer l'ETA mis à jour
        const eta = await TrackingService.calculateETA(orderId);
        
        trackingNamespace.to(`order_${orderId}`).emit('deliveryLocation', {
          orderId,
          latitude,
          longitude,
          eta: eta.etaMinutes,
          timestamp: new Date().toISOString(),
        });
        
        logger.debug(`Location updated for order ${orderId}: ${latitude}, ${longitude}`);
      } catch (error) {
        logger.error('Update location error:', error);
      }
    });

    // Mise à jour du statut de commande
    socket.on('updateOrderStatus', ({ orderId, status, message }) => {
      trackingNamespace.to(`order_${orderId}`).emit('orderStatusUpdate', {
        orderId,
        status,
        message: message || getStatusMessage(status),
        timestamp: new Date().toISOString(),
      });
      
      logger.info(`Order ${orderId} status updated to: ${status}`);
    });

    // Demander l'ETA actuel
    socket.on('requestETA', async (orderId) => {
      try {
        const eta = await TrackingService.calculateETA(orderId);
        socket.emit('etaUpdate', eta);
      } catch (error) {
        logger.error('Request ETA error:', error);
      }
    });

    // Notification livreur proche
    socket.on('deliveryNearby', ({ orderId, distance }) => {
      trackingNamespace.to(`order_${orderId}`).emit('deliveryNearby', {
        orderId,
        distance,
        message: `🚴‍♂️ Votre livreur arrive ! (~${distance} mètres)`,
        timestamp: new Date().toISOString(),
      });
    });

    // Déconnexion
    socket.on('disconnect', () => {
      logger.info(`🔌 Tracking connection disconnected: ${socket.id}`);
    });

    // Gestion des erreurs
    socket.on('error', (error) => {
      logger.error(`Socket error for ${socket.id}:`, error);
    });
  });

  logger.info('✅ Tracking socket handlers initialized');
};

// Helper pour les messages de statut
const getStatusMessage = (status) => {
  const messages = {
    pending: 'Commande en attente de confirmation',
    confirmed: '✅ Commande confirmée par le restaurant',
    preparing: '👨‍🍳 Le chef prépare votre commande',
    ready: '📦 Votre commande est prête !',
    delivering: '🛵 Le livreur est en route vers vous',
    delivered: '✅ Commande livrée ! Bon appétit !',
    completed: '⭐ Merci pour votre commande',
    cancelled: '❌ Commande annulée',
  };
  
  return messages[status] || 'Statut mis à jour';
};

