require('dotenv').config();
const app = require('./src/app');
const config = require('./src/config');
const logger = require('./src/utils/logger');
const { testConnection, syncDatabase } = require('./src/config/database');

// Importer le bot Telegram
let bot = null;
try {
  const botModule = require('./src/bot/bot');
  bot = botModule ? botModule.bot : null;
} catch (error) {
  logger.warn('Telegram bot module not loaded (token missing)');
}

const PORT = config.app.port;

// Fonction de démarrage du serveur
const startServer = async () => {
  try {
    // 1. Tester la connexion à la base de données
    logger.info('🔌 Testing database connection...');
    const dbConnected = await testConnection();
    
    if (!dbConnected) {
      logger.error('❌ Database connection failed. Exiting...');
      process.exit(1);
    }

    // 2. Synchroniser la base de données (en développement)
    // Désactivé pour l'instant car les tables existent déjà
    // if (config.app.env === 'development') {
    //   logger.info('🔄 Synchronizing database...');
    //   await syncDatabase({ alter: true }); // alter: true pour mettre à jour les tables existantes
    // }

    // 3. Démarrer le serveur HTTP
    const server = app.listen(PORT, () => {
      logger.info(`🚀 Server running on port ${PORT} in ${config.app.env} mode`);
      logger.info(`📡 API URL: ${config.app.apiUrl}`);
      logger.info(`🌐 Frontend URL: ${config.app.frontendUrl}`);
    });

    // 4. Initialiser Socket.io (pour le tracking en temps réel)
    const io = require('socket.io')(server, {
      cors: {
        origin: config.app.frontendUrl,
        methods: ['GET', 'POST'],
      },
    });

    // Stocker io dans l'app pour y accéder depuis les routes
    app.set('io', io);

    // Importer et configurer les sockets
    require('./src/sockets/tracking.socket')(io);

    logger.info('✅ Socket.io initialized successfully');

    // 5. Démarrer le bot Telegram
    if (bot) {
      try {
        const { launchBot } = require('./src/bot/bot');
        await launchBot();
      } catch (botError) {
        logger.warn('⚠️  Telegram bot not started:', botError.message);
      }
    } else {
      logger.info('ℹ️  Telegram bot disabled (no token configured)');
    }

    // Gestion de l'arrêt gracieux
    const gracefulShutdown = async (signal) => {
      logger.info(`\n${signal} received. Starting graceful shutdown...`);
      
      server.close(async () => {
        logger.info('✅ HTTP server closed');
        
        // Arrêter le bot Telegram
        if (bot) {
          try {
            bot.stop(signal);
            logger.info('✅ Telegram bot stopped');
          } catch (botError) {
            logger.warn('Bot stop error:', botError.message);
          }
        }
        
        logger.info('👋 Goodbye!');
        process.exit(0);
      });

      // Si le serveur ne se ferme pas après 10 secondes, forcer la fermeture
      setTimeout(() => {
        logger.error('⚠️  Could not close connections in time, forcefully shutting down');
        process.exit(1);
      }, 10000);
    };

    // Écouter les signaux d'arrêt
    process.once('SIGINT', () => gracefulShutdown('SIGINT'));
    process.once('SIGTERM', () => gracefulShutdown('SIGTERM'));

  } catch (error) {
    logger.error('❌ Error starting server:', error);
    process.exit(1);
  }
};

// Gestion des erreurs non gérées
process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception:', error);
  process.exit(1);
});

// Démarrer le serveur
startServer();

