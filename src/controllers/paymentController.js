const { Order } = require('../models');
const ReceiptService = require('../services/ReceiptService');

// Minimal controller: after payment verification or cash confirmation, send receipt
const sendReceipt = async (req, res, next) => {
  try {
    const { orderId } = req.body;
    const order = await Order.findByPk(orderId);
    if (!order) return res.status(404).json({ success: false, message: 'Commande introuvable' });
    await ReceiptService.sendAll(order);
    return res.status(200).json({ success: true });
  } catch (err) {
    next(err);
  }
};

module.exports = { sendReceipt };

const PaymentService = require('../services/PaymentService');
const logger = require('../utils/logger');

/**
 * @route   POST /api/payments/initiate
 * @desc    Initier un paiement pour une commande
 * @access  Private
 */
const initiatePayment = async (req, res, next) => {
  try {
    const { orderId } = req.body;

    if (!orderId) {
      return res.status(400).json({
        success: false,
        message: 'L\'ID de la commande est requis',
      });
    }

    const result = await PaymentService.initiatePayment(orderId, req.userId);

    res.status(200).json({
      success: true,
      message: result.message,
      data: {
        payment: result.payment,
        paymentRequired: result.paymentRequired,
        paymentUrl: result.paymentUrl,
        paymentToken: result.paymentToken,
        simulationMode: result.simulationMode || false,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/payments/verify/:paymentId
 * @desc    Vérifier le statut d'un paiement
 * @access  Private
 */
const verifyPayment = async (req, res, next) => {
  try {
    const result = await PaymentService.verifyPayment(req.params.paymentId);

    res.status(200).json({
      success: true,
      data: {
        payment: result.payment,
        status: result.status,
        fedapayStatus: result.fedapayStatus,
        simulationMode: result.simulationMode || false,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/payments/webhook
 * @desc    Webhook de FedaPay
 * @access  Public (mais vérifié par signature)
 */
const handleWebhook = async (req, res, next) => {
  try {
    const signature = req.headers['x-fedapay-signature'];
    const payload = req.body;

    const result = await PaymentService.handleWebhook(payload, signature);

    // Auto-send receipt if payment completed and orderId available
    if (result && result.orderId && result.status === 'completed') {
      const order = await Order.findByPk(result.orderId);
      if (order) {
        await ReceiptService.sendAll(order);
      }
    }

    // Répondre rapidement à FedaPay
    res.status(200).json({ received: true });
  } catch (error) {
    logger.error('Webhook error:', error);
    // Même en cas d'erreur, on retourne 200 pour ne pas que FedaPay réessaye
    res.status(200).json({ received: false, error: error.message });
  }
};

/**
 * @route   GET /api/payments/callback/:paymentId
 * @desc    Callback après paiement FedaPay
 * @access  Public
 */
const paymentCallback = async (req, res, next) => {
  try {
    const { paymentId } = req.params;
    const { transaction_id, status } = req.query;

    logger.info(`Payment callback received for payment ${paymentId}`);

    // Vérifier le paiement
    const result = await PaymentService.verifyPayment(paymentId);

    // Also send receipt if completed and order known
    if (result && result.orderId && result.status === 'completed') {
      const order = await Order.findByPk(result.orderId);
      if (order) {
        await ReceiptService.sendAll(order);
      }
    }

    // Rediriger vers le frontend avec le statut
    const redirectUrl = `${require('../config').app.frontendUrl}/order-confirmation?paymentId=${paymentId}&status=${status}`;
    
    res.redirect(redirectUrl);
  } catch (error) {
    logger.error('Payment callback error:', error);
    // Rediriger vers une page d'erreur
    const errorUrl = `${require('../config').app.frontendUrl}/payment-error`;
    res.redirect(errorUrl);
  }
};

/**
 * @route   GET /api/payments/history
 * @desc    Historique des paiements de l'utilisateur
 * @access  Private
 */
const getPaymentHistory = async (req, res, next) => {
  try {
    const result = await PaymentService.getUserPaymentHistory(
      req.userId,
      req.query
    );

    res.status(200).json({
      success: true,
      data: result.payments,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/payments/simulate/:paymentId
 * @desc    Simuler un paiement (dev seulement)
 * @access  Private (dev only)
 */
const simulatePayment = async (req, res, next) => {
  try {
    const { success = true } = req.body;

    const payment = await PaymentService.simulatePayment(
      req.params.paymentId,
      success
    );

    res.status(200).json({
      success: true,
      message: success ? 'Paiement simulé avec succès' : 'Échec de paiement simulé',
      data: {
        payment,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/payments/methods
 * @desc    Obtenir les méthodes de paiement disponibles
 * @access  Public
 */
const getPaymentMethods = async (req, res, next) => {
  try {
    const methods = await PaymentService.getAvailablePaymentMethods(
      req.query.city
    );

    res.status(200).json({
      success: true,
      data: {
        methods,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/payments/refund/:orderId
 * @desc    Rembourser une commande
 * @access  Private/Admin
 */
const refundPayment = async (req, res, next) => {
  try {
    const { amount, reason } = req.body;

    const result = await PaymentService.refundPayment(
      req.params.orderId,
      amount,
      reason
    );

    res.status(200).json({
      success: true,
      message: result.message,
      data: {
        payment: result.payment,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  initiatePayment,
  verifyPayment,
  handleWebhook,
  paymentCallback,
  getPaymentHistory,
  simulatePayment,
  getPaymentMethods,
  refundPayment,
  sendReceipt,
};

