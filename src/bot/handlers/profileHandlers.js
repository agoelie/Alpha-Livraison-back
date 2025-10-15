const OrderService = require('../../services/OrderService');
const logger = require('../../utils/logger');

/**
 * Handler pour afficher le profil
 */
const showProfile = async (ctx) => {
  try {
    const user = ctx.session.user;

    if (!user) {
      await ctx.reply('Veuillez d\'abord vous connecter avec /start');
      return;
    }

    // Récupérer les statistiques
    const stats = await OrderService.getUserOrderStats(user.id);

    const message = `👤 *Mon Profil*

*Informations personnelles :*
👤 Nom : ${user.firstName} ${user.lastName}
📧 Email : ${user.email}
📞 Téléphone : ${user.phone}
🆔 Telegram : @${ctx.from.username || 'N/A'}

*Statistiques :*
📦 Commandes : ${stats.totalOrders}
✅ Livrées : ${stats.completedOrders}
💰 Total dépensé : ${stats.totalSpent} FCFA
📊 Panier moyen : ${stats.averageOrderValue} FCFA

*Programme de fidélité :*
🏆 Points disponibles : *${user.loyaltyPoints} points*
💵 Valeur : ${user.loyaltyPoints} FCFA de réduction

💡 *Astuce :* Gagnez 10 points pour chaque 1000 FCFA dépensés !

Pour modifier vos informations, utilisez /settings`;

    await ctx.reply(message, { parse_mode: 'Markdown' });
  } catch (error) {
    logger.error('Show profile error:', error);
    await ctx.reply('❌ Erreur lors du chargement du profil.');
  }
};

module.exports = {
  showProfile,
};

