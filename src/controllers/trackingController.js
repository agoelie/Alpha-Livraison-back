const TrackingService = require('../services/TrackingService');

/**
 * @route   GET /api/tracking/:orderId
 * @desc    Obtenir les informations de tracking d'une commande
 * @access  Private
 */
const getTrackingInfo = async (req, res, next) => {
  try {
    const trackingInfo = await TrackingService.getTrackingInfo(
      req.params.orderId,
      req.userId
    );

    res.status(200).json({
      success: true,
      data: trackingInfo,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/tracking/location
 * @desc    Mettre à jour la position du livreur
 * @access  Private (Delivery Person)
 */
const updateDeliveryLocation = async (req, res, next) => {
  try {
    const { orderId, latitude, longitude } = req.body;

    if (!orderId || !latitude || !longitude) {
      return res.status(400).json({
        success: false,
        message: 'orderId, latitude et longitude sont requis',
      });
    }

    const result = await TrackingService.updateDeliveryLocation(
      orderId,
      latitude,
      longitude,
      req.userId
    );

    // Émettre l'événement Socket.io pour le client
    const io = req.app.get('io');
    if (io) {
      io.of('/tracking').to(`order_${orderId}`).emit('deliveryLocation', {
        orderId,
        latitude,
        longitude,
        timestamp: result.timestamp,
      });
    }

    res.status(200).json({
      success: true,
      message: 'Position mise à jour',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/tracking/eta/:orderId
 * @desc    Calculer le temps d'arrivée estimé
 * @access  Private
 */
const getETA = async (req, res, next) => {
  try {
    const eta = await TrackingService.calculateETA(req.params.orderId);

    res.status(200).json({
      success: true,
      data: eta,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getTrackingInfo,
  updateDeliveryLocation,
  getETA,
};

