# Alpha Livraison - Backend API

API REST pour la plateforme de livraison de repas Alpha Livraison au Bénin.

## 🚀 Technologies

- **Node.js** 18+
- **Express.js** - Framework web
- **Sequelize** - ORM pour SQLite
- **SQLite** - Base de données
- **Socket.io** - Communication temps réel
- **JWT** - Authentification
- **Telegraf** - Bot Telegram
- **Redis** - Cache et sessions
- **Bull** - Queue de jobs

## 📁 Structure du projet

```
api/
├── src/
│   ├── config/          # Configuration (DB, env, etc.)
│   ├── models/          # Modèles Sequelize
│   ├── controllers/     # Logique métier
│   ├── services/        # Services (paiement, notification, etc.)
│   ├── middlewares/     # Middlewares Express
│   ├── routes/          # Routes API
│   ├── bot/             # Bot Telegram
│   ├── sockets/         # WebSocket handlers
│   └── utils/           # Utilitaires
├── migrations/          # Migrations DB
├── seeders/             # Données de test
├── tests/               # Tests unitaires/intégration
├── uploads/             # Fichiers uploadés
├── logs/                # Logs applicatifs
├── .env                 # Variables d'environnement
└── server.js            # Point d'entrée
```

## 🔧 Installation

```bash
# Installer les dépendances
npm install

# Copier le fichier d'environnement
cp .env.example .env

# Configurer les variables dans .env
```

## 🗄️ Base de données

La base de données SQLite sera créée automatiquement au premier démarrage.

```bash
# Synchroniser la base de données
npm run migrate

# Ajouter des données de test
npm run seed
```

## ▶️ Démarrage

```bash
# Mode développement (avec auto-reload)
npm run dev

# Mode production
npm start
```

Le serveur démarre sur `http://localhost:5000`

## 📡 Endpoints API

### Authentification
- `POST /api/auth/register` - Inscription
- `POST /api/auth/login` - Connexion
- `POST /api/auth/logout` - Déconnexion
- `POST /api/auth/refresh` - Rafraîchir le token
- `GET /api/auth/me` - Profil utilisateur

### Restaurants
- `GET /api/restaurants` - Liste des restaurants
- `GET /api/restaurants/:id` - Détail restaurant
- `GET /api/restaurants/:id/menu` - Menu du restaurant
- `GET /api/restaurants/search` - Recherche

### Commandes
- `POST /api/orders` - Créer une commande
- `GET /api/orders` - Historique commandes
- `GET /api/orders/:id` - Détail commande
- `PUT /api/orders/:id/cancel` - Annuler commande
- `POST /api/orders/:id/review` - Noter commande

### Panier
- `GET /api/cart` - Voir le panier
- `POST /api/cart/add` - Ajouter au panier
- `PUT /api/cart/update/:itemId` - Modifier quantité
- `DELETE /api/cart/remove/:itemId` - Retirer du panier
- `DELETE /api/cart/clear` - Vider le panier

### Paiements
- `POST /api/payments/initiate` - Initier paiement
- `POST /api/payments/verify` - Vérifier paiement
- `POST /api/payments/webhook` - Webhook provider
- `GET /api/payments/history` - Historique

### Tracking
- `GET /api/tracking/:orderId` - Infos tracking
- `POST /api/tracking/location` - MAJ position livreur
- `GET /api/tracking/eta/:orderId` - Temps arrivée estimé

## 🔐 Authentification

L'API utilise JWT (JSON Web Tokens) pour l'authentification.

```bash
# Headers requis pour les routes protégées
Authorization: Bearer <votre_token>
```

## 🔌 WebSocket (Tracking temps réel)

Namespace: `/tracking`

### Events client → serveur
- `joinOrder` - Rejoindre le tracking d'une commande
- `leaveOrder` - Quitter le tracking
- `updateDeliveryLocation` - MAJ position (livreur)
- `updateOrderStatus` - MAJ statut (admin)

### Events serveur → client
- `joined` - Confirmation de connexion
- `deliveryLocation` - Position du livreur
- `orderStatusUpdate` - Changement de statut

## 🤖 Bot Telegram

Le bot Telegram permet de commander directement via Telegram.

### Configuration

1. Créer un bot avec @BotFather (voir [BOTFATHER_GUIDE.md](./docs/BOTFATHER_GUIDE.md))
2. Copier le token dans `.env` :
   ```env
   TELEGRAM_BOT_TOKEN=votre_token_ici
   ```
3. Redémarrer : `npm run dev`

### Commandes disponibles
- `/start` - Démarrer et créer un compte
- `/menu` - Voir les restaurants
- `/cart` - Voir le panier
- `/orders` - Historique des commandes
- `/track [ORDER]` - Suivre une commande
- `/profile` - Profil et points de fidélité
- `/help` - Aide

### Fonctionnalités
- ✅ Authentification automatique (Telegram ID)
- ✅ Browse restaurants par catégorie
- ✅ Ajout au panier avec quantités
- ✅ Checkout complet avec localisation
- ✅ Paiement Mobile Money intégré
- ✅ Suivi de commandes
- ✅ Programme de fidélité
- ✅ Inline keyboards interactifs

**Documentation complète :** [TELEGRAM_BOT.md](./docs/TELEGRAM_BOT.md)

## 💳 Paiements

Intégrations supportées:
- **MTN Mobile Money**
- **Moov Money**
- **FedaPay** (Agrégateur)
- Cartes bancaires (via FedaPay)
- PayPal

## 🧪 Tests

```bash
# Lancer les tests
npm test

# Tests avec coverage
npm run test:coverage
```

## 📝 Variables d'environnement

Voir `.env.example` pour la liste complète des variables.

### Variables critiques
- `JWT_SECRET` - Secret pour les tokens JWT
- `TELEGRAM_BOT_TOKEN` - Token du bot Telegram
- `FEDAPAY_API_KEY` - Clé API FedaPay
- `TWILIO_AUTH_TOKEN` - Token Twilio (SMS)

## 🚧 À implémenter

- [ ] Authentification JWT complète
- [ ] CRUD Restaurants et Menu
- [ ] Système de commandes
- [ ] Intégration paiements Mobile Money
- [ ] Bot Telegram fonctionnel
- [ ] Notifications (SMS, Email, Push)
- [ ] Tests unitaires
- [ ] Documentation Swagger

## 📄 License

MIT

