const config = require('./index');
const logger = require('../utils/logger');

// Configuration du bot Telegram
const telegramConfig = {
  token: config.telegram.token || 'YOUR_BOT_TOKEN_HERE',
  webhookDomain: config.telegram.webhookDomain,
  
  // Options du bot
  botOptions: {
    polling: !config.telegram.webhookDomain, // Polling si pas de webhook
    webhook: config.telegram.webhookDomain ? {
      domain: config.telegram.webhookDomain,
      port: config.app.port,
    } : undefined,
  },
  
  // Configuration des sessions
  sessionConfig: {
    ttl: 86400, // 24 heures
  },
};

// Vérifier la configuration
const validateTelegramConfig = () => {
  if (!telegramConfig.token || telegramConfig.token === 'YOUR_BOT_TOKEN_HERE') {
    logger.warn('⚠️  Telegram bot token not configured. Bot will not start.');
    logger.warn('   Get your token from @BotFather on Telegram');
    logger.warn('   Set TELEGRAM_BOT_TOKEN in .env file');
    return false;
  }
  
  return true;
};

module.exports = {
  telegramConfig,
  validateTelegramConfig,
};

