// ReceiptService.js - Envoi de reçus (mail / Telegram)
// Implémentation simplifiée: journalisation simulée. À remplacer par nodemailer / bot Telegram.

const logger = require('../utils/logger');

const formatCurrency = (amount) => `${Math.round(amount || 0)} FCFA`;

class ReceiptService {
  async sendEmailReceipt(order) {
    // TODO: plug nodemailer here
    logger.info(`📧 Envoi reçu email → userId=${order.userId}, orderId=${order.id}, total=${formatCurrency(order.total)}`);
    return { success: true };
  }

  async sendTelegramReceipt(order) {
    // TODO: plug Telegram bot here
    logger.info(`📨 Envoi reçu Telegram → userId=${order.userId}, orderId=${order.id}, total=${formatCurrency(order.total)}`);
    return { success: true };
  }

  async sendAll(order) {
    await this.sendEmailReceipt(order);
    await this.sendTelegramReceipt(order);
    return { success: true };
  }
}

module.exports = new ReceiptService();


