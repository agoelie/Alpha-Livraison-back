# 🤖 Bot Telegram - Alpha Livraison

## Vue d'ensemble

Bot Telegram complet permettant de commander des repas directement depuis Telegram avec paiement Mobile Money intégré.

---

## 🚀 Configuration initiale

### Étape 1 : Créer le bot avec BotFather

1. **Ouvrir Telegram** et chercher `@BotFather`

2. **Créer un nouveau bot :**
   ```
   /newbot
   ```

3. **Choisir un nom :**
   ```
   Nom: Alpha Livraison
   Username: AlphaLivraisonBot  (doit finir par 'bot')
   ```

4. **Copier le token :**
   ```
   Token: 1234567890:ABCdefGHIjklMNOpqrsTUVwxyz
   ```

5. **Configurer le bot :**
   ```
   /setdescription - Commandez vos repas préférés
   /setabouttext - Service de livraison au Bénin
   /setuserpic - Uploader le logo
   ```

6. **Activer les paiements (optionnel) :**
   ```
   /mybots → Sélectionner bot → Payments
   ```

### Étape 2 : Configurer le backend

**Fichier `.env` :**
```env
TELEGRAM_BOT_TOKEN=1234567890:ABCdefGHIjklMNOpqrsTUVwxyz
TELEGRAM_WEBHOOK_DOMAIN=  # Laisser vide pour polling
```

### Étape 3 : Démarrer

```bash
npm run dev
```

Vous devriez voir :
```
✅ FedaPay configured in sandbox mode
✅ Socket.io initialized successfully
🤖 Telegram bot started successfully (polling mode)
```

### Étape 4 : Tester

1. Chercher votre bot : `@AlphaLivraisonBot`
2. Cliquer sur `Start` ou taper `/start`
3. Le bot vous accueille et crée votre compte

---

## 📱 Commandes disponibles

### Commandes de base

| Commande | Description |
|----------|-------------|
| `/start` | Démarrer le bot et créer un compte |
| `/help` | Afficher l'aide |
| `/menu` | Voir les restaurants |
| `/cart` | Voir le panier |
| `/orders` | Historique des commandes |
| `/track [ORDER]` | Suivre une commande |
| `/profile` | Voir le profil |

### Exemple d'utilisation

```
/start
→ Compte créé automatiquement avec Telegram ID

/menu
→ Affiche les catégories de restaurants

/cart
→ Affiche le panier actuel

/orders
→ Affiche les 5 dernières commandes

/track CMD-2024-ABC123
→ Suivi temps réel de la commande

/profile
→ Affiche profil + points de fidélité
```

---

## 🎮 Flux d'utilisation

### 1. Démarrage et inscription

```
User: /start

Bot: 🎉 Bienvenue sur Alpha Livraison !

     Votre compte a été créé avec succès.
     
     [Menu avec boutons]
     🍽️ Restaurants | 🛒 Mon panier
     📋 Mes commandes | ⭐ Mes favoris
     👤 Mon profil | ❓ Aide
```

**Backend :**
- Crée User avec telegramId
- Génère JWT token
- Stocke dans session Telegram

---

### 2. Commander

```
User: [Clique "🍽️ Restaurants"]

Bot: 🍽️ Choisissez votre type de cuisine :
     
     [Inline buttons]
     🍲 Béninoise
     🍔 Fast Food
     🍱 Asiatique
     ...

User: [Clique "🍲 Béninoise"]

Bot: 🍲 Cuisine Béninoise
     
     📍 3 restaurant(s) disponibles
     
     [Inline buttons]
     Mama Africa ⭐4.8
     Chez Maman ⭐4.6
     ...

User: [Clique "Mama Africa"]

Bot: 🍽️ Mama Africa
     
     ⭐ 4.8/5 (245 avis)
     🚚 25-35 min
     💰 500 FCFA
     
     🍴 Menu:
     
     [Inline buttons]
     Pâte sauce arachide - 3500 FCFA
     Attiéké poisson - 4500 FCFA
     ...

User: [Clique "Pâte sauce arachide"]

Bot: 🍴 Pâte avec sauce d'arachide
     
     💰 3500 FCFA
     ⏱️ 20 min
     
     Choisissez la quantité:
     
     [Inline buttons]
     ➖ | 1 | ➕
     ✅ Ajouter au panier | ❌ Annuler

User: [Clique ➕ deux fois puis "Ajouter"]

Bot: ✅ Ajouté au panier !
     
     Pâte sauce arachide x3
     Total : 10500 FCFA
```

---

### 3. Panier et commande

```
User: [Clique "🛒 Mon panier"]

Bot: 🛒 Votre panier
     
     🏪 Mama Africa
     
     Articles:
     1. Pâte sauce arachide
        3 x 3500 FCFA = 10500 FCFA
     
     💵 Sous-total: 10500 FCFA
     🚚 Livraison: 500 FCFA
     ━━━━━━━━━━━━━━━━
     💰 TOTAL: 11000 FCFA
     
     [Inline buttons]
     ✅ Commander
     🗑️ Vider le panier

User: [Clique "✅ Commander"]

Bot: 📋 Récapitulatif...
     
     📍 Prochaine étape: Adresse de livraison
     
     [Keyboard buttons]
     📍 Partager ma position
     ✏️ Saisir l'adresse manuellement

User: [Clique "Partager position"]

Bot: 📍 Position enregistrée
     
     Maintenant, choisissez votre mode de paiement:
     
     [Inline buttons]
     📱 MTN Mobile Money
     📱 Moov Money
     💳 Carte bancaire
     💵 Espèces

User: [Clique "📱 MTN Mobile Money"]

Bot: ✅ Commande créée !
     
     📋 Numéro: CMD-2024-ABC123
     💰 Total: 11000 FCFA
     
     💳 Cliquez pour payer:
     👉 [Payer maintenant](link)
     
     Utilisez /track pour suivre.
```

---

### 4. Suivi de commande

```
User: /track CMD-2024-ABC123

Bot: 📍 Suivi de commande
     
     📋 CMD-2024-ABC123
     
     Statut actuel:
     ✅ Confirmée - 14h30
     👨‍🍳 En préparation - 14h45
     📦 Prête - 15h10
     🛵 En livraison - 15h15
     
     ⏱️ Livraison: 15-20 min
     
     🚴‍♂️ Livreur: Koffi Jean ⭐4.9
     📞 +229 97 99 99 99
     📍 Distance: 2.3 km
```

Bot envoie aussi des notifications automatiques :
```
🔔 Votre commande CMD-2024-ABC123 est confirmée !
🔔 Le restaurant prépare votre commande 👨‍🍳
🔔 Votre livreur arrive dans 5 minutes ! 🛵
🔔 Commande livrée ! Bon appétit ! 🎉
```

---

### 5. Historique

```
User: /orders

Bot: 📋 Vos commandes (12)
     
     1. CMD-2024-ABC123
        ✅ Livrée
        🏪 Mama Africa
        💰 11000 FCFA
        📅 09/10/2024
     
     2. CMD-2024-DEF456
        🛵 En livraison
        🏪 Burger Palace
        💰 5500 FCFA
        📅 09/10/2024
     
     ...
     
     /track_ORDER_NUMBER pour suivre
```

---

### 6. Profil et fidélité

```
User: /profile

Bot: 👤 Mon Profil
     
     Informations:
     👤 Marie Koffi
     📧 marie.koffi@example.com
     📞 +229 97 65 43 21
     
     Statistiques:
     📦 Commandes: 47
     ✅ Livrées: 45
     💰 Total: 345,000 FCFA
     📊 Panier moyen: 7,666 FCFA
     
     Programme fidélité:
     🏆 Points: 3,450 points
     💵 Valeur: 3,450 FCFA
     
     💡 Gagnez 10 pts / 1000 FCFA !
```

---

## 🎨 Fonctionnalités

### ✅ Implémentées

- ✅ **Authentification automatique** (Telegram ID)
- ✅ **Browse restaurants** par catégorie
- ✅ **Menu interactif** avec photos
- ✅ **Panier** avec quantités
- ✅ **Checkout** complet
- ✅ **Paiement Mobile Money** (lien FedaPay)
- ✅ **Paiement cash** à la livraison
- ✅ **Historique commandes**
- ✅ **Profil** et statistiques
- ✅ **Points de fidélité**
- ✅ **Inline keyboards** interactifs
- ✅ **Session management**

### 🔜 À venir (optionnel)

- [ ] Notifications push automatiques
- [ ] Suivi carte interactive (Telegram)
- [ ] Recherche inline (`@AlphaLivraisonBot pizza`)
- [ ] Commandes groupées
- [ ] Favoris
- [ ] Programme de parrainage
- [ ] Admin commands
- [ ] Support multilingue

---

## 🔧 Architecture technique

### Session management

```javascript
ctx.session = {
  // Auth
  userId: 'uuid',
  user: {...},
  token: 'jwt_token',
  
  // Panier
  cart: {
    items: [{...}],
    restaurantId: 'uuid'
  },
  
  // Navigation
  currentRestaurants: [...],
  currentRestaurant: {...},
  currentMenu: [...],
  selectedMenuItem: {...},
  selectedQuantity: 1,
  
  // Checkout
  checkoutStep: 'address|payment',
  checkoutData: {...},
  deliveryAddress: {...},
  paymentMethod: 'mtn_money',
}
```

### Handlers par fonctionnalité

```
src/bot/
├── bot.js                     # Configuration principale
├── commands/
│   ├── start.js               # /start - Inscription
│   └── help.js                # /help - Aide
├── handlers/
│   ├── restaurantHandlers.js  # Browse restaurants
│   ├── cartHandlers.js        # Gestion panier
│   ├── orderHandlers.js       # Commandes
│   └── profileHandlers.js     # Profil user
└── keyboards/
    └── index.js               # Tous les keyboards
```

### Callback query patterns

```javascript
// Restaurants
'cuisine_beninese'           → showRestaurantsByCategory
'restaurant_uuid'            → showRestaurantDetail

// Menu
'addcart_uuid'              → selectMenuItem
'qty_inc_uuid'              → updateQuantity
'confirm_add_uuid_3'        → confirmAddToCart

// Panier
'view_cart'                 → showCart
'cart_clear'                → clearCart

// Checkout
'checkout_start'            → startCheckout
'pay_mtn_money'             → selectPaymentMethod

// Orders
'track_uuid'                → trackOrder
'review_uuid'               → ratingKeyboard
'rate_uuid_5'               → submitReview
```

---

## 🎯 Intégration avec les services

Le bot utilise tous les services backend :

```javascript
// Authentification
AuthService.loginWithTelegram(telegramId)

// Restaurants
RestaurantService.getAllRestaurants(filters)
RestaurantService.getRestaurantById(id)
RestaurantService.getRestaurantMenu(id)

// Menu
MenuService.getMenuItemById(id)

// Commandes
OrderService.createOrder(userId, orderData)
OrderService.getUserOrders(userId)
OrderService.getOrderById(orderId)

// Paiements
PaymentService.initiatePayment(orderId)
PaymentService.verifyPayment(paymentId)
```

---

## 💾 Stockage panier

**Actuellement :** Session Telegram (en mémoire)

**Avantages :**
- ✅ Rapide
- ✅ Pas de DB
- ✅ Simple

**Inconvénients :**
- ❌ Perdu si bot redémarre
- ❌ Ne persiste pas longtemps

**Alternative production :**

Sauvegarder dans CartService :

```javascript
// Dans confirmAddToCart
await CartService.addToCart(
  ctx.session.userId,
  menuItemId,
  quantity
);

// Puis récupérer
const cart = await CartService.getCart(ctx.session.userId);
```

---

## 📲 Types de messages

### Messages simples

```javascript
await ctx.reply('Texte simple');
```

### Messages avec Markdown

```javascript
await ctx.reply(
  '*Gras* _Italique_ `Code`',
  { parse_mode: 'Markdown' }
);
```

### Messages avec keyboard

```javascript
await ctx.reply('Message', mainMenuKeyboard());
```

### Messages avec inline keyboard

```javascript
await ctx.reply('Message', {
  reply_markup: {
    inline_keyboard: [
      [{ text: 'Bouton 1', callback_data: 'action_1' }],
      [{ text: 'Bouton 2', url: 'https://...' }],
    ]
  }
});
```

### Éditer un message

```javascript
await ctx.editMessageText('Nouveau texte', keyboard);
```

### Répondre à un callback

```javascript
await ctx.answerCbQuery('Texte popup');
await ctx.answerCbQuery('Alert!', { show_alert: true });
```

---

## 🎨 Keyboards

### Main Menu (reply keyboard)

```
🍽️ Restaurants | 🛒 Mon panier
📋 Mes commandes | ⭐ Mes favoris
👤 Mon profil | ❓ Aide
```

Persistent, toujours visible en bas.

### Inline Keyboards (dans les messages)

**Catégories :**
```
🍲 Béninoise
🍔 Fast Food
🍱 Asiatique
✨ Tous les restaurants
« Retour
```

**Restaurant :**
```
Pâte sauce arachide - 3500 FCFA
Attiéké poisson - 4500 FCFA
Riz sauce gombo - 3000 FCFA
────────────────
🛒 Voir le panier | « Retour
```

**Quantité :**
```
➖ | 3 | ➕
✅ Ajouter au panier | ❌ Annuler
```

**Paiement :**
```
📱 MTN Mobile Money
📱 Moov Money
💳 Carte bancaire
💵 Espèces
« Retour
```

---

## 🔐 Authentification

### Auto-login via Telegram

```javascript
// Pas besoin de mot de passe !
const telegramId = ctx.from.id.toString();
const result = await AuthService.loginWithTelegram(telegramId);

// Session créée automatiquement
ctx.session.token = result.tokens.accessToken;
ctx.session.userId = result.user.id;
```

### User créé avec :

- `firstName`: Prénom Telegram
- `lastName`: Nom Telegram
- `telegramId`: ID Telegram unique
- `telegramUsername`: @username
- `email`: `telegram_{id}@alphalivraison.com`
- `phone`: Temporaire (à mettre à jour)

---

## 📝 Session

### Structure

```javascript
ctx.session = {
  // Authentification
  userId: 'uuid',
  user: { firstName, lastName, loyaltyPoints, ... },
  token: 'jwt_token',
  
  // Panier
  cart: {
    items: [
      {
        menuItemId: 'uuid',
        name: 'Pâte sauce arachide',
        price: 3500,
        quantity: 2,
        image: 'url'
      }
    ],
    restaurantId: 'uuid'
  },
  
  // Navigation
  currentRestaurants: [...],
  selectedMenuItem: {...},
  selectedQuantity: 3,
  
  // Checkout
  checkoutStep: 'address',
  deliveryAddress: {
    latitude: 6.3703,
    longitude: 2.3912,
    city: 'Cotonou',
    phone: '+22997654321'
  },
  paymentMethod: 'mtn_money'
}
```

### Persistance

Par défaut, sessions en mémoire (redémarrage = perte).

Pour persister avec Redis :

```javascript
const session = require('telegraf-session-redis');

bot.use(session({
  store: {
    host: 'localhost',
    port: 6379
  }
}));
```

---

## 🔔 Notifications

### Envoyer une notification

```javascript
// Depuis n'importe où dans le backend
const { bot } = require('./src/bot/bot');

bot.telegram.sendMessage(
  telegramId,
  '🔔 Votre commande est confirmée !'
);
```

### Notifications automatiques

À implémenter dans OrderService :

```javascript
// Quand statut change
if (newStatus === 'confirmed') {
  bot.telegram.sendMessage(
    user.telegramId,
    '✅ Commande confirmée ! Le restaurant prépare...'
  );
}

if (newStatus === 'delivering') {
  bot.telegram.sendMessage(
    user.telegramId,
    '🛵 Votre livreur arrive dans 10-15 minutes !'
  );
}
```

---

## 🧪 Tests

### Test complet manuel

1. **Démarrer le serveur**
   ```bash
   npm run dev
   ```

2. **Ouvrir Telegram** et chercher votre bot

3. **Tester le flux complet :**
   - `/start` → Compte créé
   - Cliquer "🍽️ Restaurants"
   - Choisir catégorie
   - Choisir restaurant
   - Ajouter plats
   - "🛒 Mon panier"
   - "✅ Commander"
   - Partager position
   - Choisir paiement
   - Commande créée

4. **Tester autres commandes :**
   - `/cart` → Voir panier
   - `/orders` → Historique
   - `/profile` → Profil
   - `/help` → Aide

---

## 🚀 Déploiement

### Mode Polling (développement)

Par défaut, le bot utilise **polling** :
- ✅ Simple
- ✅ Fonctionne derrière firewall
- ❌ Moins efficace
- ❌ Latence légère

```env
TELEGRAM_WEBHOOK_DOMAIN=  # Vide
```

### Mode Webhook (production)

Pour la production, utiliser **webhooks** :
- ✅ Plus rapide
- ✅ Plus efficace
- ✅ Recommandé par Telegram
- ❌ Nécessite HTTPS

**Configuration :**

```env
TELEGRAM_WEBHOOK_DOMAIN=https://api.alphalivraison.com
```

Le bot configurera automatiquement :
```
https://api.alphalivraison.com/webhooks/telegram
```

---

## 🎁 Fonctionnalités spéciales

### Inline mode (à implémenter)

Permet de chercher depuis n'importe quel chat :

```
@AlphaLivraisonBot burger

→ Résultats:
   Burger Classic - 5500 FCFA
   Chicken Burger - 4800 FCFA
```

**Configuration BotFather :**
```
/setinline
/setinlinefeedback
```

### Commandes de groupe

Le bot peut être ajouté à des groupes pour :
- Commandes collectives
- Partage de menus
- Statistiques d'équipe

---

## 🛠️ Personnalisation

### Commandes du bot

Configurer dans BotFather :

```
/setcommands

start - Démarrer le bot
menu - Voir les restaurants
cart - Mon panier
orders - Mes commandes
track - Suivre une commande
profile - Mon profil
help - Aide
```

### Photo de profil

```
/setuserpic
→ Uploader le logo Alpha Livraison
```

### Description

```
/setdescription

Commandez vos repas préférés à Cotonou, Calavi et Porto-Novo.
Livraison rapide. Paiement Mobile Money.
```

---

## 🐛 Dépannage

### Bot ne démarre pas

```bash
# Vérifier le token
echo $TELEGRAM_BOT_TOKEN

# Vérifier les logs
tail -f logs/all.log

# Le bot est désactivé si pas de token
ℹ️  Telegram bot disabled (no token configured)
```

### Commandes ne répondent pas

```bash
# Redémarrer le bot
npm run dev

# Vérifier les erreurs
tail -f logs/error.log
```

### Session perdue

```bash
# Normal si redémarrage du serveur
# Solution: Utiliser Redis pour les sessions

npm install telegraf-session-redis
```

---

## 📊 Statistiques

**Commandes du bot :** 7  
**Callback handlers :** 15+  
**Keyboards :** 10  
**Lignes de code :** ~800

---

## 📞 Support

**Telegram :**
- Documentation : https://core.telegram.org/bots
- BotFather : @BotFather
- Support : @BotSupport

**Telegraf.js :**
- Docs : https://telegraf.js.org
- GitHub : https://github.com/telegraf/telegraf

---

## ✅ Checklist

Avant de lancer :

- [x] Bot créé avec BotFather
- [x] Token copié dans .env
- [x] Backend configuré
- [x] Services intégrés
- [x] Keyboards créés
- [x] Handlers implémentés
- [x] Session management
- [ ] Tests complets
- [ ] Notifications activées
- [ ] Production (webhook)

---

**Le bot est maintenant fonctionnel ! 🎉**

Testez-le avec `/start` sur Telegram !

