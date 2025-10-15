const { Payment, Order, User } = require('../models');
const { FedaPay } = require('../config/fedapay');
const config = require('../config');
const logger = require('../utils/logger');
const crypto = require('crypto');

class PaymentService {
  /**
   * Initier un paiement avec FedaPay
   */
  static async initiatePayment(orderId, userId) {
    try {
      // Récupérer la commande
      const order = await Order.findOne({
        where: { id: orderId, userId },
        include: [
          { model: User, as: 'user' },
        ],
      });

      if (!order) {
        throw new Error('Commande non trouvée');
      }

      if (order.paymentStatus === 'paid') {
        throw new Error('Cette commande a déjà été payée');
      }

      if (order.status === 'cancelled') {
        throw new Error('Cette commande a été annulée');
      }

      // Créer un enregistrement de paiement
      const payment = await Payment.create({
        orderId: order.id,
        userId: order.userId,
        amount: order.total,
        method: order.paymentMethod,
        status: 'pending',
        paymentProvider: 'fedapay',
        phoneNumber: order.deliveryAddress.phone,
      });

      // Si paiement cash, pas besoin de FedaPay
      if (order.paymentMethod === 'cash') {
        await payment.update({ status: 'completed' });
        await order.update({ 
          paymentStatus: 'paid',
          status: 'confirmed',
        });

        logger.info(`Cash payment registered for order ${order.orderNumber}`);

        return {
          payment,
          paymentRequired: false,
          message: 'Paiement en espèces à la livraison',
        };
      }

      // Créer une transaction FedaPay
      let transaction;
      
      try {
        // Initialiser FedaPay si pas déjà fait
        FedaPay.setApiKey(config.payment.fedapay.apiKey);
        FedaPay.setEnvironment(config.payment.fedapay.mode);

        // Créer la transaction
        transaction = await FedaPay.Transaction.create({
          description: `Commande ${order.orderNumber} - Alpha Livraison`,
          amount: order.total,
          currency: {
            iso: 'XOF', // Franc CFA
          },
          callback_url: `${config.app.apiUrl}/api/payments/callback/${payment.id}`,
          customer: {
            firstname: order.user.firstName,
            lastname: order.user.lastName,
            email: order.user.email,
            phone_number: {
              number: order.deliveryAddress.phone,
              country: 'bj', // Bénin
            },
          },
        });

        // Générer le token de paiement
        const token = await transaction.generateToken();

        // Mettre à jour le paiement avec l'ID de transaction
        await payment.update({
          transactionId: transaction.id,
          status: 'processing',
          metadata: {
            fedapay_transaction_id: transaction.id,
            token: token.token,
            payment_url: token.url,
          },
        });

        logger.info(`Payment initiated via FedaPay for order ${order.orderNumber}`);

        return {
          payment,
          paymentRequired: true,
          paymentUrl: token.url,
          paymentToken: token.token,
          transactionId: transaction.id,
          message: 'Paiement initié avec succès',
        };
      } catch (fedapayError) {
        logger.error('FedaPay transaction error:', fedapayError);
        
        // Fallback: Mode simulation pour développement
        if (config.app.env === 'development') {
          await payment.update({
            transactionId: `SIM-${Date.now()}`,
            status: 'processing',
            metadata: {
              mode: 'simulation',
              message: 'Mode simulation - Configurez FedaPay pour production',
            },
          });

          return {
            payment,
            paymentRequired: true,
            paymentUrl: `${config.app.frontendUrl}/payment/simulation/${payment.id}`,
            simulationMode: true,
            message: 'Mode simulation - FedaPay non configuré',
          };
        }

        throw new Error('Erreur lors de l\'initialisation du paiement');
      }
    } catch (error) {
      logger.error('Initiate payment error:', error);
      throw error;
    }
  }

  /**
   * Vérifier le statut d'un paiement
   */
  static async verifyPayment(paymentId) {
    try {
      const payment = await Payment.findByPk(paymentId, {
        include: [{ model: Order, as: 'order' }],
      });

      if (!payment) {
        throw new Error('Paiement non trouvé');
      }

      // Si c'est un paiement cash, déjà géré
      if (payment.method === 'cash') {
        return {
          payment,
          status: payment.status,
          message: 'Paiement en espèces',
        };
      }

      // Si mode simulation
      if (payment.metadata?.mode === 'simulation') {
        return {
          payment,
          status: payment.status,
          simulationMode: true,
          message: 'Mode simulation actif',
        };
      }

      // Vérifier avec FedaPay
      try {
        FedaPay.setApiKey(config.payment.fedapay.apiKey);
        FedaPay.setEnvironment(config.payment.fedapay.mode);

        const transaction = await FedaPay.Transaction.retrieve(payment.transactionId);

        // Mettre à jour le statut selon FedaPay
        let newStatus = payment.status;
        if (transaction.status === 'approved') {
          newStatus = 'completed';
        } else if (transaction.status === 'declined' || transaction.status === 'cancelled') {
          newStatus = 'failed';
        }

        if (newStatus !== payment.status) {
          await payment.update({ 
            status: newStatus,
            metadata: { ...payment.metadata, fedapay_status: transaction.status },
          });

          // Mettre à jour la commande si paiement réussi
          if (newStatus === 'completed') {
            await payment.order.update({
              paymentStatus: 'paid',
              status: 'confirmed',
            });
          }
        }

        return {
          payment,
          status: newStatus,
          fedapayStatus: transaction.status,
        };
      } catch (fedapayError) {
        logger.error('FedaPay verification error:', fedapayError);
        
        return {
          payment,
          status: payment.status,
          error: 'Impossible de vérifier avec FedaPay',
        };
      }
    } catch (error) {
      logger.error('Verify payment error:', error);
      throw error;
    }
  }

  /**
   * Traiter le webhook de FedaPay
   */
  static async handleWebhook(payload, signature) {
    try {
      // Vérifier la signature du webhook
      const expectedSignature = crypto
        .createHmac('sha256', config.payment.fedapay.webhookSecret || 'default_secret')
        .update(JSON.stringify(payload))
        .digest('hex');

      // En développement, on skip la vérification si pas de secret configuré
      if (config.app.env === 'production' && signature !== expectedSignature) {
        throw new Error('Signature de webhook invalide');
      }

      const { event, entity } = payload;

      logger.info(`Webhook received: ${event}`);

      // Traiter selon le type d'événement
      if (event === 'transaction.approved') {
        await this.handleTransactionApproved(entity);
      } else if (event === 'transaction.declined') {
        await this.handleTransactionDeclined(entity);
      } else if (event === 'transaction.cancelled') {
        await this.handleTransactionCancelled(entity);
      }

      return { success: true };
    } catch (error) {
      logger.error('Webhook handling error:', error);
      throw error;
    }
  }

  /**
   * Gérer une transaction approuvée
   */
  static async handleTransactionApproved(transactionData) {
    try {
      const payment = await Payment.findOne({
        where: { transactionId: transactionData.id },
        include: [{ model: Order, as: 'order' }],
      });

      if (!payment) {
        logger.warn(`Payment not found for transaction ${transactionData.id}`);
        return;
      }

      // Mettre à jour le paiement
      await payment.update({
        status: 'completed',
        metadata: {
          ...payment.metadata,
          approved_at: new Date(),
          fedapay_data: transactionData,
        },
      });

      // Mettre à jour la commande
      await payment.order.update({
        paymentStatus: 'paid',
        status: 'confirmed',
      });

      logger.info(`Payment approved for order ${payment.order.orderNumber}`);

      // Envoyer notification (sera implémenté dans l'étape notifications)
      // await NotificationService.send(...)

      return payment;
    } catch (error) {
      logger.error('Handle transaction approved error:', error);
      throw error;
    }
  }

  /**
   * Gérer une transaction refusée
   */
  static async handleTransactionDeclined(transactionData) {
    try {
      const payment = await Payment.findOne({
        where: { transactionId: transactionData.id },
        include: [{ model: Order, as: 'order' }],
      });

      if (!payment) {
        return;
      }

      await payment.update({
        status: 'failed',
        failureReason: transactionData.reason || 'Transaction refusée',
        metadata: {
          ...payment.metadata,
          declined_at: new Date(),
          fedapay_data: transactionData,
        },
      });

      await payment.order.update({
        paymentStatus: 'failed',
      });

      logger.warn(`Payment declined for order ${payment.order.orderNumber}`);

      return payment;
    } catch (error) {
      logger.error('Handle transaction declined error:', error);
      throw error;
    }
  }

  /**
   * Gérer une transaction annulée
   */
  static async handleTransactionCancelled(transactionData) {
    try {
      const payment = await Payment.findOne({
        where: { transactionId: transactionData.id },
        include: [{ model: Order, as: 'order' }],
      });

      if (!payment) {
        return;
      }

      await payment.update({
        status: 'failed',
        failureReason: 'Transaction annulée par l\'utilisateur',
      });

      logger.info(`Payment cancelled for order ${payment.order.orderNumber}`);

      return payment;
    } catch (error) {
      logger.error('Handle transaction cancelled error:', error);
      throw error;
    }
  }

  /**
   * Rembourser un paiement
   */
  static async refundPayment(orderId, refundAmount, reason = '') {
    try {
      const order = await Order.findByPk(orderId, {
        include: [{ model: Payment, as: 'payment' }],
      });

      if (!order) {
        throw new Error('Commande non trouvée');
      }

      if (!order.payment || order.payment.status !== 'completed') {
        throw new Error('Aucun paiement à rembourser');
      }

      const payment = order.payment;
      const amountToRefund = refundAmount || payment.amount;

      if (amountToRefund > payment.amount) {
        throw new Error('Le montant du remboursement dépasse le montant payé');
      }

      // Créer le remboursement via FedaPay
      try {
        FedaPay.setApiKey(config.payment.fedapay.apiKey);
        FedaPay.setEnvironment(config.payment.fedapay.mode);

        // Note: FedaPay ne supporte pas encore les remboursements automatiques
        // Il faut contacter le support. On enregistre juste la demande.

        await payment.update({
          status: 'refunded',
          refundAmount: amountToRefund,
          refundReason: reason,
          refundedAt: new Date(),
        });

        await order.update({
          paymentStatus: 'refunded',
        });

        logger.info(`Refund requested for order ${order.orderNumber}: ${amountToRefund} FCFA`);

        return {
          payment,
          message: 'Demande de remboursement enregistrée',
          note: 'Le remboursement sera traité manuellement par FedaPay',
        };
      } catch (fedapayError) {
        logger.error('FedaPay refund error:', fedapayError);
        
        // En mode dev, on simule le remboursement
        if (config.app.env === 'development') {
          await payment.update({
            status: 'refunded',
            refundAmount: amountToRefund,
            refundReason: reason,
            refundedAt: new Date(),
          });

          return {
            payment,
            simulationMode: true,
            message: 'Remboursement simulé (mode dev)',
          };
        }

        throw new Error('Erreur lors du remboursement');
      }
    } catch (error) {
      logger.error('Refund payment error:', error);
      throw error;
    }
  }

  /**
   * Obtenir l'historique des paiements d'un utilisateur
   */
  static async getUserPaymentHistory(userId, filters = {}) {
    try {
      const { page = 1, limit = 20, status, method } = filters;
      const offset = (page - 1) * limit;

      const whereClause = { userId };
      if (status) whereClause.status = status;
      if (method) whereClause.method = method;

      const { count, rows: payments } = await Payment.findAndCountAll({
        where: whereClause,
        include: [
          {
            model: Order,
            as: 'order',
            attributes: ['id', 'orderNumber', 'total', 'status'],
          },
        ],
        order: [['createdAt', 'DESC']],
        limit: parseInt(limit),
        offset,
      });

      return {
        payments,
        pagination: {
          total: count,
          page: parseInt(page),
          limit: parseInt(limit),
          totalPages: Math.ceil(count / limit),
        },
      };
    } catch (error) {
      logger.error('Get payment history error:', error);
      throw error;
    }
  }

  /**
   * Simuler un paiement (pour développement)
   */
  static async simulatePayment(paymentId, success = true) {
    try {
      if (config.app.env !== 'development') {
        throw new Error('La simulation n\'est disponible qu\'en développement');
      }

      const payment = await Payment.findByPk(paymentId, {
        include: [{ model: Order, as: 'order' }],
      });

      if (!payment) {
        throw new Error('Paiement non trouvé');
      }

      if (success) {
        await payment.update({
          status: 'completed',
          transactionId: `SIM-SUCCESS-${Date.now()}`,
          metadata: {
            ...payment.metadata,
            simulation: true,
            simulated_at: new Date(),
          },
        });

        await payment.order.update({
          paymentStatus: 'paid',
          status: 'confirmed',
        });

        logger.info(`Payment simulated (SUCCESS) for order ${payment.order.orderNumber}`);
      } else {
        await payment.update({
          status: 'failed',
          failureReason: 'Simulation d\'échec de paiement',
          transactionId: `SIM-FAILED-${Date.now()}`,
        });

        await payment.order.update({
          paymentStatus: 'failed',
        });

        logger.info(`Payment simulated (FAILED) for order ${payment.order.orderNumber}`);
      }

      return payment;
    } catch (error) {
      logger.error('Simulate payment error:', error);
      throw error;
    }
  }

  /**
   * Obtenir les méthodes de paiement disponibles
   */
  static async getAvailablePaymentMethods(city = null) {
    try {
      const methods = [
        {
          id: 'mtn_money',
          name: 'MTN Mobile Money',
          description: 'Paiement sécurisé avec MTN MoMo',
          icon: '📱',
          available: true,
          fees: 0, // Pas de frais supplémentaires
          processors: ['FedaPay'],
        },
        {
          id: 'moov_money',
          name: 'Moov Money',
          description: 'Paiement sécurisé avec Moov Money',
          icon: '📱',
          available: true,
          fees: 0,
          processors: ['FedaPay'],
        },
        {
          id: 'card',
          name: 'Carte bancaire',
          description: 'Visa, Mastercard',
          icon: '💳',
          available: true,
          fees: 0,
          processors: ['FedaPay'],
        },
        {
          id: 'paypal',
          name: 'PayPal',
          description: 'Paiement international',
          icon: '🅿️',
          available: false, // À activer plus tard
          fees: 0,
          processors: [],
        },
        {
          id: 'cash',
          name: 'Espèces',
          description: 'Paiement à la livraison',
          icon: '💵',
          available: true,
          fees: 0,
          processors: [],
        },
      ];

      return methods;
    } catch (error) {
      logger.error('Get payment methods error:', error);
      throw error;
    }
  }
}

module.exports = PaymentService;

