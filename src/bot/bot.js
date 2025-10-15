const { Telegraf, session } = require('telegraf');
const { telegramConfig, validateTelegramConfig } = require('../config/telegram');
const logger = require('../utils/logger');

// Importer les commandes
const startCommand = require('./commands/start');
const helpCommand = require('./commands/help');

// Importer les handlers
const {
  showCuisineTypes,
  showRestaurantsByCategory,
  showRestaurantDetail,
  selectMenuItem,
  updateQuantity,
  confirmAddToCart,
} = require('./handlers/restaurantHandlers');

const {
  showCart,
  clearCart,
  startCheckout,
  handleLocation,
  selectPaymentMethod,
  showOrders,
  trackOrder,
} = require('./handlers/orderHandlers');

const { showProfile } = require('./handlers/profileHandlers');

const { mainMenuKeyboard } = require('./keyboards');

// Vérifier la configuration
if (!validateTelegramConfig()) {
  logger.warn('⚠️  Telegram bot not started - token missing');
  module.exports = null;
  return;
}

// Créer le bot
const bot = new Telegraf(telegramConfig.token);

// Middleware de session
bot.use(session({
  defaultSession: () => ({
    cart: { items: [], restaurantId: null },
    user: null,
    userId: null,
    token: null,
    checkoutStep: null,
    checkoutData: null,
    deliveryAddress: null,
  }),
}));

// Middleware de logging
bot.use(async (ctx, next) => {
  const start = Date.now();
  await next();
  const ms = Date.now() - start;
  logger.debug(`Telegram update processed in ${ms}ms`);
});

// Middleware pour vérifier l'authentification
const requireAuth = async (ctx, next) => {
  if (!ctx.session.userId) {
    await ctx.reply(
      '🔐 Veuillez d\'abord vous connecter avec /start',
      mainMenuKeyboard()
    );
    return;
  }
  await next();
};

// ==================== COMMANDES ====================

// Commande /start
bot.start(startCommand);

// Commande /help
bot.help(helpCommand);

// Commande /menu
bot.command('menu', requireAuth, showCuisineTypes);

// Commande /cart
bot.command('cart', requireAuth, showCart);

// Commande /orders
bot.command('orders', requireAuth, showOrders);

// Commande /track
bot.command('track', requireAuth, trackOrder);

// Commande /profile
bot.command('profile', requireAuth, showProfile);

// ==================== MESSAGES TEXTE ====================

// Menu principal via boutons
bot.hears('🍽️ Restaurants', requireAuth, showCuisineTypes);
bot.hears('🛒 Mon panier', requireAuth, showCart);
bot.hears('📋 Mes commandes', requireAuth, showOrders);
bot.hears('👤 Mon profil', requireAuth, showProfile);
bot.hears('❓ Aide', helpCommand);
bot.hears('🏠 Menu principal', requireAuth, async (ctx) => {
  await ctx.reply(
    '🏠 *Menu principal*\n\nQue souhaitez-vous faire ?',
    {
      parse_mode: 'Markdown',
      ...mainMenuKeyboard(),
    }
  );
});

// Gestion de la localisation
bot.on('location', requireAuth, handleLocation);

// ==================== CALLBACK QUERIES ====================

// Restaurants
bot.action('show_restaurants', requireAuth, showCuisineTypes);
bot.action(/^cuisine_(.+)$/, requireAuth, showRestaurantsByCategory);
bot.action(/^restaurant_(.+)$/, requireAuth, showRestaurantDetail);

// Menu items
bot.action(/^addcart_(.+)$/, requireAuth, selectMenuItem);
bot.action(/^qty_(inc|dec)_(.+)$/, requireAuth, updateQuantity);
bot.action(/^confirm_add_(.+)_(\d+)$/, requireAuth, confirmAddToCart);

// Panier
bot.action('view_cart', requireAuth, showCart);
bot.action('cart_clear', requireAuth, clearCart);

// Checkout
bot.action('checkout_start', requireAuth, startCheckout);
bot.action(/^pay_(.+)$/, requireAuth, selectPaymentMethod);

// Navigation
bot.action('back_main', async (ctx) => {
  await ctx.editMessageText(
    '🏠 Menu principal',
    mainMenuKeyboard()
  );
  await ctx.answerCbQuery();
});

bot.action('back_cuisines', requireAuth, showCuisineTypes);

bot.action('back_restaurants', async (ctx) => {
  if (ctx.session.currentRestaurants) {
    await showRestaurantsByCategory(ctx);
  } else {
    await showCuisineTypes(ctx);
  }
});

bot.action('cancel_add', async (ctx) => {
  await ctx.answerCbQuery('Annulé');
  await ctx.deleteMessage();
});

// ==================== GESTION D'ERREURS ====================

bot.catch((err, ctx) => {
  logger.error(`Telegram bot error for ${ctx.updateType}:`, err);
  ctx.reply('❌ Une erreur est survenue. Veuillez réessayer.');
});

// ==================== LANCEMENT ====================

const launchBot = async () => {
  try {
    if (telegramConfig.botOptions.polling) {
      await bot.launch();
      logger.info('🤖 Telegram bot started successfully (polling mode)');
    } else {
      // Mode webhook (pour production)
      await bot.launch({
        webhook: {
          domain: telegramConfig.webhookDomain,
          port: telegramConfig.botOptions.webhook.port,
        },
      });
      logger.info(`🤖 Telegram bot started successfully (webhook mode)`);
    }

    // Graceful stop
    process.once('SIGINT', () => bot.stop('SIGINT'));
    process.once('SIGTERM', () => bot.stop('SIGTERM'));

    return bot;
  } catch (error) {
    logger.error('❌ Failed to launch Telegram bot:', error);
    throw error;
  }
};

module.exports = {
  bot,
  launchBot,
};

