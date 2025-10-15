const { Markup } = require('telegraf');

/**
 * Menu principal
 */
const mainMenuKeyboard = () => {
  return Markup.keyboard([
    ['🍽️ Restaurants', '🛒 Mon panier'],
    ['📋 Mes commandes', '⭐ Mes favoris'],
    ['👤 Mon profil', '❓ Aide'],
  ])
    .resize()
    .persistent();
};

/**
 * Keyboard pour revenir au menu principal
 */
const backToMainMenu = () => {
  return Markup.keyboard([['🏠 Menu principal']])
    .resize()
    .oneTime();
};

/**
 * Inline keyboard pour les catégories de restaurants
 */
const cuisineTypesKeyboard = (cuisineTypes) => {
  const buttons = cuisineTypes.map((type) => {
    const labels = {
      beninese: '🍲 Béninoise',
      'fast-food': '🍔 Fast Food',
      asian: '🍱 Asiatique',
      european: '🍝 Européenne',
      healthy: '🥗 Healthy',
      desserts: '🍰 Desserts',
    };
    
    return [Markup.button.callback(
      labels[type] || type,
      `cuisine_${type}`
    )];
  });
  
  buttons.push([Markup.button.callback('✨ Tous les restaurants', 'cuisine_all')]);
  buttons.push([Markup.button.callback('« Retour', 'back_main')]);
  
  return Markup.inlineKeyboard(buttons);
};

/**
 * Inline keyboard pour liste de restaurants
 */
const restaurantsListKeyboard = (restaurants, offset = 0) => {
  const buttons = restaurants.slice(offset, offset + 5).map((restaurant) => [
    Markup.button.callback(
      `${restaurant.name} ⭐${restaurant.rating}`,
      `restaurant_${restaurant.id}`
    ),
  ]);
  
  // Boutons de pagination
  const paginationButtons = [];
  if (offset > 0) {
    paginationButtons.push(Markup.button.callback('◀️ Précédent', `restaurants_prev_${offset}`));
  }
  if (restaurants.length > offset + 5) {
    paginationButtons.push(Markup.button.callback('Suivant ▶️', `restaurants_next_${offset}`));
  }
  
  if (paginationButtons.length > 0) {
    buttons.push(paginationButtons);
  }
  
  buttons.push([Markup.button.callback('« Retour aux catégories', 'back_cuisines')]);
  
  return Markup.inlineKeyboard(buttons);
};

/**
 * Inline keyboard pour le menu d'un restaurant
 */
const restaurantMenuKeyboard = (restaurantId, menuItems) => {
  const buttons = menuItems.map((item) => [
    Markup.button.callback(
      `${item.name} - ${item.price} FCFA`,
      `addcart_${item.id}`
    ),
  ]);
  
  buttons.push([
    Markup.button.callback('🛒 Voir le panier', 'view_cart'),
    Markup.button.callback('« Retour', 'back_restaurants'),
  ]);
  
  return Markup.inlineKeyboard(buttons);
};

/**
 * Inline keyboard pour gérer la quantité
 */
const quantityKeyboard = (menuItemId, currentQty = 1) => {
  return Markup.inlineKeyboard([
    [
      Markup.button.callback('➖', `qty_dec_${menuItemId}`),
      Markup.button.callback(`${currentQty}`, `qty_show_${menuItemId}`),
      Markup.button.callback('➕', `qty_inc_${menuItemId}`),
    ],
    [
      Markup.button.callback('✅ Ajouter au panier', `confirm_add_${menuItemId}_${currentQty}`),
      Markup.button.callback('❌ Annuler', 'cancel_add'),
    ],
  ]);
};

/**
 * Inline keyboard pour le panier
 */
const cartKeyboard = (cartItems) => {
  const buttons = [];
  
  if (cartItems.length > 0) {
    buttons.push([
      Markup.button.callback('✅ Commander', 'checkout_start'),
    ]);
    
    buttons.push([
      Markup.button.callback('🗑️ Vider le panier', 'cart_clear'),
    ]);
  }
  
  buttons.push([
    Markup.button.callback('« Retour au menu', 'back_main'),
  ]);
  
  return Markup.inlineKeyboard(buttons);
};

/**
 * Inline keyboard pour confirmer la commande
 */
const confirmOrderKeyboard = () => {
  return Markup.inlineKeyboard([
    [
      Markup.button.callback('✅ Confirmer et payer', 'order_confirm'),
    ],
    [
      Markup.button.callback('✏️ Modifier panier', 'view_cart'),
      Markup.button.callback('❌ Annuler', 'order_cancel'),
    ],
  ]);
};

/**
 * Inline keyboard pour choisir le mode de paiement
 */
const paymentMethodKeyboard = () => {
  return Markup.inlineKeyboard([
    [Markup.button.callback('📱 MTN Mobile Money', 'pay_mtn_money')],
    [Markup.button.callback('📱 Moov Money', 'pay_moov_money')],
    [Markup.button.callback('💳 Carte bancaire', 'pay_card')],
    [Markup.button.callback('💵 Espèces (à la livraison)', 'pay_cash')],
    [Markup.button.callback('« Retour', 'back_checkout')],
  ]);
};

/**
 * Inline keyboard pour une commande
 */
const orderActionsKeyboard = (orderId, status) => {
  const buttons = [];
  
  // Bouton suivre (si en cours)
  if (['confirmed', 'preparing', 'ready', 'delivering'].includes(status)) {
    buttons.push([Markup.button.callback('📍 Suivre en temps réel', `track_${orderId}`)]);
  }
  
  // Bouton annuler (si possible)
  if (['pending', 'confirmed', 'preparing'].includes(status)) {
    buttons.push([Markup.button.callback('❌ Annuler la commande', `cancel_order_${orderId}`)]);
  }
  
  // Bouton noter (si livrée)
  if (status === 'delivered') {
    buttons.push([Markup.button.callback('⭐ Noter la commande', `review_${orderId}`)]);
  }
  
  // Bouton recommander (si terminée)
  if (['delivered', 'completed'].includes(status)) {
    buttons.push([Markup.button.callback('🔄 Recommander', `reorder_${orderId}`)]);
  }
  
  buttons.push([Markup.button.callback('« Retour aux commandes', 'back_orders')]);
  
  return Markup.inlineKeyboard(buttons);
};

/**
 * Inline keyboard pour la notation
 */
const ratingKeyboard = (orderId) => {
  return Markup.inlineKeyboard([
    [
      Markup.button.callback('⭐', `rate_${orderId}_1`),
      Markup.button.callback('⭐⭐', `rate_${orderId}_2`),
      Markup.button.callback('⭐⭐⭐', `rate_${orderId}_3`),
    ],
    [
      Markup.button.callback('⭐⭐⭐⭐', `rate_${orderId}_4`),
      Markup.button.callback('⭐⭐⭐⭐⭐', `rate_${orderId}_5`),
    ],
    [Markup.button.callback('« Annuler', 'cancel_rating')],
  ]);
};

/**
 * Keyboard pour partager la localisation
 */
const locationKeyboard = () => {
  return Markup.keyboard([
    [Markup.button.locationRequest('📍 Partager ma position')],
    [Markup.button.text('✏️ Saisir l\'adresse manuellement')],
    ['« Annuler'],
  ])
    .resize()
    .oneTime();
};

/**
 * Keyboard de confirmation simple
 */
const confirmCancelKeyboard = (action) => {
  return Markup.inlineKeyboard([
    [
      Markup.button.callback('✅ Oui, confirmer', `confirm_${action}`),
      Markup.button.callback('❌ Non, annuler', `cancel_${action}`),
    ],
  ]);
};

module.exports = {
  mainMenuKeyboard,
  backToMainMenu,
  cuisineTypesKeyboard,
  restaurantsListKeyboard,
  restaurantMenuKeyboard,
  quantityKeyboard,
  cartKeyboard,
  confirmOrderKeyboard,
  paymentMethodKeyboard,
  orderActionsKeyboard,
  ratingKeyboard,
  locationKeyboard,
  confirmCancelKeyboard,
};

