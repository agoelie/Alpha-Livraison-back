const { Sequelize } = require('sequelize');
const config = require('./index');
const logger = require('../utils/logger');

// Initialiser Sequelize avec SQLite
const sequelize = new Sequelize({
  dialect: config.database.dialect,
  storage: config.database.storage,
  logging: config.database.logging,
  define: {
    timestamps: true, // Ajoute createdAt et updatedAt automatiquement
    underscored: true, // Utilise snake_case pour les noms de colonnes
  },
  pool: {
    max: 5,
    min: 0,
    acquire: 30000,
    idle: 10000,
  },
});

// Tester la connexion
const testConnection = async () => {
  try {
    await sequelize.authenticate();
    logger.info('✅ Database connection established successfully (SQLite)');
    return true;
  } catch (error) {
    logger.error('❌ Unable to connect to database:', error);
    return false;
  }
};

// Synchroniser les modèles avec la base de données
const syncDatabase = async (options = {}) => {
  try {
    await sequelize.sync(options);
    logger.info('✅ Database synchronized successfully');
    return true;
  } catch (error) {
    logger.error('❌ Database sync failed:', error);
    return false;
  }
};

module.exports = {
  sequelize,
  testConnection,
  syncDatabase,
  Sequelize,
};

