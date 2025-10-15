const RestaurantService = require('../../services/RestaurantService');
const { cartKeyboard, backToMainMenu } = require('../keyboards');
const logger = require('../../utils/logger');

/**
 * Handler pour afficher le panier
 */
const showCart = async (ctx) => {
  try {
    const cart = ctx.session.cart || { items: [], restaurantId: null };

    if (cart.items.length === 0) {
      const message = `🛒 *Votre panier est vide*

Ajoutez des plats en cliquant sur "🍽️ Restaurants" !`;

      if (ctx.callbackQuery) {
        await ctx.editMessageText(message, {
          parse_mode: 'Markdown',
          ...cartKeyboard([]),
        });
        await ctx.answerCbQuery();
      } else {
        await ctx.reply(message, {
          parse_mode: 'Markdown',
          ...backToMainMenu(),
        });
      }
      return;
    }

    // Récupérer les infos du restaurant
    let restaurant = null;
    let deliveryFee = 500;

    if (cart.restaurantId) {
      restaurant = await RestaurantService.getRestaurantById(cart.restaurantId);
      deliveryFee = restaurant.deliveryFee;
    }

    // Calculer les totaux
    const subtotal = cart.items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
    const total = subtotal + deliveryFee;

    // Construire le message
    let message = `🛒 *Votre panier*\n\n`;
    
    if (restaurant) {
      message += `🏪 Restaurant : ${restaurant.name}\n`;
      message += `📍 ${restaurant.city}\n\n`;
    }

    message += `*Articles :*\n`;
    cart.items.forEach((item, index) => {
      message += `${index + 1}. ${item.name}\n`;
      message += `   ${item.quantity} x ${item.price} FCFA = ${item.quantity * item.price} FCFA\n\n`;
    });

    message += `💵 *Sous-total :* ${subtotal} FCFA\n`;
    message += `🚚 *Frais de livraison :* ${deliveryFee} FCFA\n`;
    message += `━━━━━━━━━━━━━━━━\n`;
    message += `💰 *TOTAL :* *${total} FCFA*\n\n`;
    
    if (restaurant && subtotal < restaurant.minOrderAmount) {
      message += `⚠️ Montant minimum : ${restaurant.minOrderAmount} FCFA\n`;
      message += `Il manque ${restaurant.minOrderAmount - subtotal} FCFA\n`;
    }

    if (ctx.callbackQuery) {
      await ctx.editMessageText(message, {
        parse_mode: 'Markdown',
        ...cartKeyboard(cart.items),
      });
      await ctx.answerCbQuery();
    } else {
      await ctx.reply(message, {
        parse_mode: 'Markdown',
        ...cartKeyboard(cart.items),
      });
    }
  } catch (error) {
    logger.error('Show cart error:', error);
    await ctx.reply('❌ Erreur lors de l\'affichage du panier.');
  }
};

/**
 * Handler pour vider le panier
 */
const clearCart = async (ctx) => {
  try {
    ctx.session.cart = { items: [], restaurantId: null };

    await ctx.editMessageText(
      '🗑️ *Panier vidé*\n\nVotre panier a été vidé avec succès.',
      {
        parse_mode: 'Markdown',
        reply_markup: {
          inline_keyboard: [
            [{ text: '🍽️ Voir les restaurants', callback_data: 'show_restaurants' }],
            [{ text: '« Menu principal', callback_data: 'back_main' }],
          ],
        },
      }
    );

    await ctx.answerCbQuery('Panier vidé');
  } catch (error) {
    logger.error('Clear cart error:', error);
    await ctx.answerCbQuery('❌ Erreur');
  }
};

module.exports = {
  showCart,
  clearCart,
};

