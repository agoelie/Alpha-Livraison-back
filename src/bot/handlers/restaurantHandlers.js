const RestaurantService = require('../../services/RestaurantService');
const MenuService = require('../../services/MenuService');
const {
  cuisineTypesKeyboard,
  restaurantsListKeyboard,
  restaurantMenuKeyboard,
  quantityKeyboard,
  backToMainMenu,
} = require('../keyboards');
const logger = require('../../utils/logger');

/**
 * Handler pour afficher les catégories de restaurants
 */
const showCuisineTypes = async (ctx) => {
  try {
    const cuisineTypes = await RestaurantService.getCuisineTypes();

    await ctx.reply(
      '🍽️ *Choisissez votre type de cuisine :*',
      {
        parse_mode: 'Markdown',
        ...cuisineTypesKeyboard(cuisineTypes),
      }
    );
  } catch (error) {
    logger.error('Show cuisine types error:', error);
    await ctx.reply('❌ Erreur lors du chargement des catégories.');
  }
};

/**
 * Handler pour afficher les restaurants d'une catégorie
 */
const showRestaurantsByCategory = async (ctx) => {
  try {
    const cuisineType = ctx.match[1]; // Extrait de 'cuisine_beninese'
    
    const filters = cuisineType === 'all' ? {} : { cuisineType };
    const result = await RestaurantService.getAllRestaurants({
      ...filters,
      isOpen: true,
      limit: 50,
    });

    const restaurants = result.restaurants;

    if (restaurants.length === 0) {
      await ctx.answerCbQuery('Aucun restaurant trouvé dans cette catégorie.');
      return;
    }

    const labels = {
      beninese: '🍲 Cuisine Béninoise',
      'fast-food': '🍔 Fast Food',
      asian: '🍱 Cuisine Asiatique',
      european: '🍝 Cuisine Européenne',
      healthy: '🥗 Healthy Food',
      all: '✨ Tous les restaurants',
    };

    const categoryLabel = labels[cuisineType] || cuisineType;

    await ctx.editMessageText(
      `${categoryLabel}\n\n📍 ${restaurants.length} restaurant(s) disponible(s)`,
      restaurantsListKeyboard(restaurants, 0)
    );

    // Sauvegarder la liste dans la session pour pagination
    ctx.session.currentRestaurants = restaurants;

    await ctx.answerCbQuery();
  } catch (error) {
    logger.error('Show restaurants by category error:', error);
    await ctx.answerCbQuery('❌ Erreur lors du chargement.');
  }
};

/**
 * Handler pour afficher le détail d'un restaurant
 */
const showRestaurantDetail = async (ctx) => {
  try {
    const restaurantId = ctx.match[1]; // Extrait de 'restaurant_uuid'

    const restaurant = await RestaurantService.getRestaurantById(restaurantId);
    const menuResult = await RestaurantService.getRestaurantMenu(restaurantId);

    const message = `🍽️ *${restaurant.name}*

📝 ${restaurant.description}

⭐ Note : ${restaurant.rating}/5 (${restaurant.totalReviews} avis)
🚚 Livraison : ${restaurant.deliveryTime}
💰 Frais : ${restaurant.deliveryFee} FCFA
📦 Minimum : ${restaurant.minOrderAmount} FCFA
📍 ${restaurant.address}, ${restaurant.city}

🍴 *Menu :* (${menuResult.menuItems.length} plats)`;

    await ctx.editMessageText(
      message,
      {
        parse_mode: 'Markdown',
        ...restaurantMenuKeyboard(restaurantId, menuResult.menuItems),
      }
    );

    // Sauvegarder le restaurant dans la session
    ctx.session.currentRestaurant = restaurant;
    ctx.session.currentMenu = menuResult.menuItems;

    await ctx.answerCbQuery();
  } catch (error) {
    logger.error('Show restaurant detail error:', error);
    await ctx.answerCbQuery('❌ Erreur lors du chargement du restaurant.');
  }
};

/**
 * Handler pour ajouter un plat au panier (étape 1: choisir quantité)
 */
const selectMenuItem = async (ctx) => {
  try {
    const menuItemId = ctx.match[1]; // Extrait de 'addcart_uuid'

    const menuItem = await MenuService.getMenuItemById(menuItemId);

    const message = `🍴 *${menuItem.name}*

📝 ${menuItem.description || 'Délicieux plat'}

💰 Prix : *${menuItem.price} FCFA*
⏱️ Préparation : ${menuItem.preparationTime} min
${menuItem.calories ? `🔥 Calories : ${menuItem.calories} kcal` : ''}

🏪 Restaurant : ${menuItem.restaurant.name}

*Choisissez la quantité :*`;

    await ctx.editMessageText(
      message,
      {
        parse_mode: 'Markdown',
        ...quantityKeyboard(menuItemId, 1),
      }
    );

    // Sauvegarder le plat sélectionné
    ctx.session.selectedMenuItem = menuItem;
    ctx.session.selectedQuantity = 1;

    await ctx.answerCbQuery();
  } catch (error) {
    logger.error('Select menu item error:', error);
    await ctx.answerCbQuery('❌ Erreur lors du chargement du plat.');
  }
};

/**
 * Handler pour modifier la quantité
 */
const updateQuantity = async (ctx) => {
  try {
    const action = ctx.match[1]; // 'inc' ou 'dec'
    const menuItemId = ctx.match[2];

    let currentQty = ctx.session.selectedQuantity || 1;

    if (action === 'inc' && currentQty < 20) {
      currentQty++;
    } else if (action === 'dec' && currentQty > 1) {
      currentQty--;
    } else {
      await ctx.answerCbQuery('Quantité min: 1, max: 20');
      return;
    }

    ctx.session.selectedQuantity = currentQty;

    // Mettre à jour le keyboard
    await ctx.editMessageReplyMarkup(quantityKeyboard(menuItemId, currentQty).reply_markup);
    await ctx.answerCbQuery(`Quantité: ${currentQty}`);
  } catch (error) {
    logger.error('Update quantity error:', error);
    await ctx.answerCbQuery('❌ Erreur');
  }
};

/**
 * Handler pour confirmer l'ajout au panier
 */
const confirmAddToCart = async (ctx) => {
  try {
    const menuItemId = ctx.match[1];
    const quantity = parseInt(ctx.match[2]) || 1;

    const menuItem = ctx.session.selectedMenuItem;

    if (!menuItem) {
      await ctx.answerCbQuery('❌ Plat non trouvé. Veuillez réessayer.');
      return;
    }

    // Ajouter au panier de la session
    if (!ctx.session.cart) {
      ctx.session.cart = {
        items: [],
        restaurantId: null,
      };
    }

    // Vérifier restaurant unique
    if (
      ctx.session.cart.restaurantId &&
      ctx.session.cart.restaurantId !== menuItem.restaurantId
    ) {
      await ctx.answerCbQuery(
        '⚠️ Vous ne pouvez commander que dans un restaurant à la fois.',
        { show_alert: true }
      );
      return;
    }

    // Vérifier si l'article existe déjà
    const existingItem = ctx.session.cart.items.find(
      (item) => item.menuItemId === menuItemId
    );

    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      ctx.session.cart.items.push({
        menuItemId,
        name: menuItem.name,
        price: menuItem.price,
        quantity,
        image: menuItem.image,
      });
      ctx.session.cart.restaurantId = menuItem.restaurantId;
    }

    await ctx.answerCbQuery(`✅ ${menuItem.name} x${quantity} ajouté au panier !`);
    
    await ctx.editMessageText(
      `✅ *Ajouté au panier !*

${menuItem.name} x${quantity}
Total article : ${menuItem.price * quantity} FCFA

🛒 Vous avez maintenant ${ctx.session.cart.items.reduce((sum, item) => sum + item.quantity, 0)} article(s) dans votre panier.

Que souhaitez-vous faire ?`,
      {
        parse_mode: 'Markdown',
        reply_markup: {
          inline_keyboard: [
            [
              { text: '➕ Continuer mes achats', callback_data: `restaurant_${menuItem.restaurantId}` },
            ],
            [
              { text: '🛒 Voir le panier', callback_data: 'view_cart' },
            ],
            [
              { text: '« Retour aux restaurants', callback_data: 'back_restaurants' },
            ],
          ],
        },
      }
    );
  } catch (error) {
    logger.error('Confirm add to cart error:', error);
    await ctx.answerCbQuery('❌ Erreur lors de l\'ajout au panier.');
  }
};

module.exports = {
  showCuisineTypes,
  showRestaurantsByCategory,
  showRestaurantDetail,
  selectMenuItem,
  updateQuantity,
  confirmAddToCart,
};

