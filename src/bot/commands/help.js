/**
 * Commande /help
 */
const helpCommand = async (ctx) => {
  const helpMessage = `📖 *Aide - Alpha Livraison Bot*

🤖 *Commandes disponibles :*

/start - Démarrer ou redémarrer le bot
/menu - Voir les restaurants
/cart - Voir votre panier
/orders - Voir vos commandes
/track - Suivre une commande
/profile - Voir votre profil
/help - Afficher cette aide

🍽️ *Comment commander ?*

1. Tapez /menu ou cliquez sur "🍽️ Restaurants"
2. Choisissez votre restaurant préféré
3. Ajoutez des plats à votre panier
4. Cliquez sur "🛒 Mon panier"
5. Confirmez votre commande
6. Payez en Mobile Money ou cash
7. Suivez votre livraison en temps réel !

💳 *Paiements acceptés :*
• MTN Mobile Money
• Moov Money
• Carte bancaire
• Espèces à la livraison

📍 *Livraison :*
Cotonou, Calavi et Porto-Novo
Livraison moyenne : 30-45 minutes

🎁 *Points de fidélité :*
Gagnez 10 points pour chaque 1000 FCFA
Utilisez vos points pour des réductions !

❓ *Besoin d'aide ?*
Contactez notre support :
📞 +229 90 00 00 00
📧 support@alphalivraison.com

⏰ *Horaires :*
Lun-Dim : 8h00 - 23h00`;

  await ctx.reply(helpMessage, { parse_mode: 'Markdown' });
};

module.exports = helpCommand;

