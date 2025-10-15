const AuthService = require('../../services/AuthService');
const { mainMenuKeyboard } = require('../keyboards');
const logger = require('../../utils/logger');

/**
 * Commande /start
 */
const startCommand = async (ctx) => {
  try {
    const telegramId = ctx.from.id.toString();
    const telegramUsername = ctx.from.username;
    const firstName = ctx.from.first_name;
    const lastName = ctx.from.last_name || '';

    // Connexion ou création de compte via Telegram
    const result = await AuthService.loginWithTelegram(telegramId, telegramUsername);

    // Sauvegarder le token dans la session
    ctx.session.token = result.tokens.accessToken;
    ctx.session.userId = result.user.id;
    ctx.session.user = result.user;

    logger.info(`Telegram user started bot: ${telegramId} (${telegramUsername})`);

    // Message de bienvenue
    const welcomeMessage = result.isNewUser
      ? `🎉 *Bienvenue sur Alpha Livraison !*

Bonjour ${firstName} ${lastName} !

Votre compte a été créé avec succès. Vous pouvez maintenant commander vos repas préférés directement depuis Telegram.

🍽️ *Comment ça marche ?*
1️⃣ Choisissez votre restaurant
2️⃣ Ajoutez vos plats au panier
3️⃣ Confirmez votre adresse
4️⃣ Payez en Mobile Money
5️⃣ Suivez votre livraison en temps réel

💰 *Moyens de paiement :*
• MTN Mobile Money
• Moov Money
• Carte bancaire
• Espèces à la livraison

📍 *Zones de livraison :*
• Cotonou (30-45 min)
• Calavi (35-50 min)
• Porto-Novo (40-60 min)

🎁 *Programme de fidélité :*
Gagnez 10 points pour chaque 1000 FCFA dépensés !

Utilisez le menu ci-dessous pour commencer 👇`
      : `👋 *Bon retour ${firstName} !*

Heureux de vous revoir sur Alpha Livraison.

🏆 Vous avez *${result.user.loyaltyPoints} points* de fidélité !

Que souhaitez-vous commander aujourd'hui ? 🍽️`;

    await ctx.reply(welcomeMessage, {
      parse_mode: 'Markdown',
      ...mainMenuKeyboard(),
    });
  } catch (error) {
    logger.error('Start command error:', error);
    await ctx.reply(
      '❌ Une erreur est survenue. Veuillez réessayer avec /start'
    );
  }
};

module.exports = startCommand;

