const FedaPay = require('fedapay');
const config = require('./index');
const logger = require('../utils/logger');

// Configuration de FedaPay
const initFedaPay = () => {
  try {
    // Configurer l'API key
    FedaPay.setApiKey(config.payment.fedapay.apiKey);
    
    // Définir l'environnement (sandbox ou production)
    FedaPay.setEnvironment(config.payment.fedapay.mode);
    
    logger.info(`✅ FedaPay configured in ${config.payment.fedapay.mode} mode`);
    
    return FedaPay;
  } catch (error) {
    logger.error('❌ FedaPay configuration error:', error);
    throw error;
  }
};

module.exports = {
  initFedaPay,
  FedaPay,
};

