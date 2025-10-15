const OrderService = require('../../services/OrderService');
const PaymentService = require('../../services/PaymentService');
const RestaurantService = require('../../services/RestaurantService');
const {
  confirmOrderKeyboard,
  paymentMethodKeyboard,
  orderActionsKeyboard,
  ratingKeyboard,
  locationKeyboard,
} = require('../keyboards');
const logger = require('../../utils/logger');

/**
 * Handler pour démarrer le processus de commande
 */
const startCheckout = async (ctx) => {
  try {
    const cart = ctx.session.cart || { items: [] };

    if (cart.items.length === 0) {
      await ctx.answerCbQuery('Votre panier est vide !', { show_alert: true });
      return;
    }

    // Récupérer le restaurant
    const restaurant = await RestaurantService.getRestaurantById(cart.restaurantId);
    
    // Calculer totaux
    const subtotal = cart.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const deliveryFee = restaurant.deliveryFee;
    const total = subtotal + deliveryFee;

    // Vérifier montant minimum
    if (subtotal < restaurant.minOrderAmount) {
      await ctx.answerCbQuery(
        `Montant minimum : ${restaurant.minOrderAmount} FCFA\nIl manque ${restaurant.minOrderAmount - subtotal} FCFA`,
        { show_alert: true }
      );
      return;
    }

    const message = `📋 *Récapitulatif de votre commande*

🏪 Restaurant : ${restaurant.name}

*Articles :*
${cart.items.map((item, i) => `${i + 1}. ${item.name} x${item.quantity} - ${item.price * item.quantity} FCFA`).join('\n')}

💵 Sous-total : ${subtotal} FCFA
🚚 Livraison : ${deliveryFee} FCFA
━━━━━━━━━━━━━━━━
💰 *TOTAL : ${total} FCFA*

📍 *Prochaine étape : Adresse de livraison*

Veuillez partager votre position ou saisir votre adresse.`;

    await ctx.editMessageText(message, {
      parse_mode: 'Markdown',
    });

    await ctx.reply(
      'Choisissez une option :',
      locationKeyboard()
    );

    // Sauvegarder l'état
    ctx.session.checkoutStep = 'address';
    ctx.session.checkoutData = {
      subtotal,
      deliveryFee,
      total,
      restaurantId: cart.restaurantId,
    };

    await ctx.answerCbQuery();
  } catch (error) {
    logger.error('Start checkout error:', error);
    await ctx.answerCbQuery('❌ Erreur lors du checkout');
  }
};

/**
 * Handler pour la localisation
 */
const handleLocation = async (ctx) => {
  try {
    if (ctx.session.checkoutStep !== 'address') {
      await ctx.reply('Veuillez d\'abord commencer une commande.');
      return;
    }

    const { latitude, longitude } = ctx.message.location;

    // Sauvegarder la position
    ctx.session.deliveryAddress = {
      latitude,
      longitude,
      city: 'Cotonou', // À déterminer avec Google Maps API
      street: `Position GPS: ${latitude.toFixed(4)}, ${longitude.toFixed(4)}`,
      phone: ctx.session.user.phone,
    };

    await ctx.reply(
      `📍 *Position enregistrée*\n\nMaintenant, choisissez votre mode de paiement :`,
      {
        parse_mode: 'Markdown',
        ...paymentMethodKeyboard(),
      }
    );

    ctx.session.checkoutStep = 'payment';
  } catch (error) {
    logger.error('Handle location error:', error);
    await ctx.reply('❌ Erreur lors de l\'enregistrement de la position');
  }
};

/**
 * Handler pour le choix du mode de paiement
 */
const selectPaymentMethod = async (ctx) => {
  try {
    const paymentMethod = ctx.match[1]; // Extrait de 'pay_mtn_money'

    const paymentLabels = {
      mtn_money: 'MTN Mobile Money',
      moov_money: 'Moov Money',
      card: 'Carte bancaire',
      cash: 'Espèces',
    };

    ctx.session.paymentMethod = paymentMethod;

    const cart = ctx.session.cart;
    const checkoutData = ctx.session.checkoutData;
    const deliveryAddress = ctx.session.deliveryAddress;

    if (!deliveryAddress) {
      await ctx.answerCbQuery('Veuillez d\'abord fournir votre adresse.', { show_alert: true });
      return;
    }

    // Créer la commande via l'API
    const orderData = {
      deliveryAddress,
      paymentMethod,
      notes: 'Commande via Telegram',
    };

    // Note: On devrait utiliser CartService ici, mais pour simplifier on crée directement
    // En utilisant les données du cart de la session

    const message = `✅ *Commande confirmée*

Mode de paiement : ${paymentLabels[paymentMethod]}

${paymentMethod === 'cash' 
  ? '💵 Vous paierez en espèces à la livraison.'
  : '💳 Vous allez être redirigé vers le paiement.'}

Créons votre commande...`;

    await ctx.editMessageText(message, { parse_mode: 'Markdown' });
    await ctx.answerCbQuery();

    // Simuler la création de commande
    // (Dans une vraie implémentation, on utiliserait OrderService)
    setTimeout(async () => {
      const orderNumber = `CMD-2024-${Date.now().toString(36).toUpperCase().slice(-6)}`;
      
      const confirmMessage = `🎉 *Commande créée avec succès !*

📋 Numéro : *${orderNumber}*
💰 Total : ${checkoutData.total} FCFA
🚚 Livraison : ${checkoutData.deliveryFee} FCFA

${paymentMethod === 'cash' 
  ? '✅ Votre commande est confirmée !\n\n📍 Le restaurant prépare votre commande.\n⏱️ Livraison estimée : 30-45 minutes\n\nVous recevrez des notifications à chaque étape.'
  : '💳 Cliquez sur le lien ci-dessous pour payer :\n👉 [Payer maintenant](https://payment.link)'}

Utilisez /track pour suivre votre commande.`;

      await ctx.reply(confirmMessage, { parse_mode: 'Markdown' });

      // Vider le panier
      ctx.session.cart = { items: [], restaurantId: null };
      ctx.session.checkoutStep = null;
    }, 2000);
  } catch (error) {
    logger.error('Select payment method error:', error);
    await ctx.answerCbQuery('❌ Erreur lors du paiement');
  }
};

/**
 * Handler pour afficher les commandes
 */
const showOrders = async (ctx) => {
  try {
    if (!ctx.session.userId) {
      await ctx.reply('Veuillez d\'abord vous connecter avec /start');
      return;
    }

    // Récupérer les commandes de l'utilisateur
    const result = await OrderService.getUserOrders(ctx.session.userId, { limit: 10 });

    if (result.orders.length === 0) {
      await ctx.reply(
        '📋 *Aucune commande*\n\nVous n\'avez pas encore passé de commande.\n\nCommandez maintenant en cliquant sur "🍽️ Restaurants" !',
        { parse_mode: 'Markdown' }
      );
      return;
    }

    let message = `📋 *Vos commandes* (${result.orders.length})\n\n`;

    result.orders.slice(0, 5).forEach((order, index) => {
      const statusEmojis = {
        pending: '⏳',
        confirmed: '✅',
        preparing: '👨‍🍳',
        ready: '📦',
        delivering: '🛵',
        delivered: '✅',
        completed: '⭐',
        cancelled: '❌',
      };

      const statusLabels = {
        pending: 'En attente',
        confirmed: 'Confirmée',
        preparing: 'En préparation',
        ready: 'Prête',
        delivering: 'En livraison',
        delivered: 'Livrée',
        completed: 'Terminée',
        cancelled: 'Annulée',
      };

      message += `${index + 1}. *${order.orderNumber}*\n`;
      message += `   ${statusEmojis[order.status]} ${statusLabels[order.status]}\n`;
      message += `   🏪 ${order.restaurant.name}\n`;
      message += `   💰 ${order.total} FCFA\n`;
      message += `   📅 ${new Date(order.createdAt).toLocaleDateString('fr-FR')}\n\n`;
    });

    message += `\nCliquez sur /track_ORDER_NUMBER pour suivre une commande.`;

    await ctx.reply(message, { parse_mode: 'Markdown' });
  } catch (error) {
    logger.error('Show orders error:', error);
    await ctx.reply('❌ Erreur lors du chargement des commandes.');
  }
};

/**
 * Handler pour suivre une commande
 */
const trackOrder = async (ctx) => {
  try {
    // Extraire l'ID de commande du texte
    const text = ctx.message?.text || ctx.match?.[1] || '';
    const orderNumber = text.replace('/track', '').trim();

    if (!orderNumber) {
      await ctx.reply(
        '📍 *Suivre une commande*\n\nUtilisation : /track CMD-2024-XXXXXX',
        { parse_mode: 'Markdown' }
      );
      return;
    }

    // Chercher la commande (simulation pour l'instant)
    const message = `📍 *Suivi de commande*

📋 Numéro : ${orderNumber}

*Statut actuel :*
✅ Commande confirmée - 14h30
👨‍🍳 En préparation - 14h45
📦 Prête - 15h10
🛵 En cours de livraison - 15h15

⏱️ *Livraison estimée : 15-20 minutes*

🚴‍♂️ *Votre livreur :*
Koffi Jean - ⭐ 4.9/5
📞 +229 97 99 99 99

📍 Position : En route vers vous
🗺️ Distance : 2.3 km

Vous recevrez une notification quand il arrive.`;

    await ctx.reply(message, { parse_mode: 'Markdown' });
  } catch (error) {
    logger.error('Track order error:', error);
    await ctx.reply('❌ Erreur lors du suivi de la commande.');
  }
};

module.exports = {
  showCart,
  clearCart,
  startCheckout,
  handleLocation,
  selectPaymentMethod,
  showOrders,
  trackOrder,
};

