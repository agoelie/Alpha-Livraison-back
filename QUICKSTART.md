# 🚀 Guide de démarrage rapide - Alpha Livraison API

## ✅ Ce qui a été fait (Étapes 1-2)

### 1. Initialisation du projet ✅
- ✅ Projet Node.js initialisé avec npm
- ✅ 24 dépendances installées (Express, Sequelize, Socket.io, Telegraf, etc.)
- ✅ Structure MVC complète créée
- ✅ Fichiers de configuration (.env, .gitignore)
- ✅ Système de logging (Winston)

### 2. Base de données SQLite ✅
- ✅ Configuration Sequelize pour SQLite
- ✅ 7 modèles créés :
  - User (clients, admins, livreurs)
  - Restaurant
  - MenuItem (plats)
  - Order (commandes)
  - OrderItem (détail commandes)
  - Address (adresses livraison)
  - Payment (paiements)
- ✅ Relations entre modèles définies
- ✅ Fichier database.sqlite créé automatiquement

### 3. Serveur Express ✅
- ✅ Application Express configurée
- ✅ Middlewares de sécurité (Helmet, CORS)
- ✅ Socket.io pour tracking temps réel
- ✅ 9 routes définies (structure de base)
- ✅ Gestion d'erreurs globale
- ✅ Logging des requêtes HTTP

### 4. Structure des fichiers ✅

```
api/
├── src/
│   ├── config/
│   │   ├── index.js              # Configuration centralisée
│   │   └── database.js           # Config Sequelize SQLite
│   ├── models/
│   │   ├── index.js              # Export + relations
│   │   ├── User.js               # ✅
│   │   ├── Restaurant.js         # ✅
│   │   ├── MenuItem.js           # ✅
│   │   ├── Order.js              # ✅
│   │   ├── OrderItem.js          # ✅
│   │   ├── Address.js            # ✅
│   │   └── Payment.js            # ✅
│   ├── routes/
│   │   ├── auth.routes.js        # ⚠️  À implémenter
│   │   ├── user.routes.js        # ⚠️  À implémenter
│   │   ├── restaurant.routes.js  # ⚠️  À implémenter
│   │   ├── menu.routes.js        # ⚠️  À implémenter
│   │   ├── order.routes.js       # ⚠️  À implémenter
│   │   ├── cart.routes.js        # ⚠️  À implémenter
│   │   ├── payment.routes.js     # ⚠️  À implémenter
│   │   ├── tracking.routes.js    # ⚠️  À implémenter
│   │   └── admin.routes.js       # ⚠️  À implémenter
│   ├── sockets/
│   │   └── tracking.socket.js    # ✅ Handlers WebSocket
│   ├── utils/
│   │   └── logger.js             # ✅ Winston logger
│   └── app.js                    # ✅ App Express
├── .env                          # ✅ Variables d'env
├── .env.example                  # ✅ Template
├── .gitignore                    # ✅
├── package.json                  # ✅
├── server.js                     # ✅ Point d'entrée
├── database.sqlite               # ✅ Créé automatiquement
└── README.md                     # ✅ Documentation
```

## 🧪 Tester l'installation

```bash
# 1. Démarrer le serveur
npm run dev

# 2. Tester l'API (dans un autre terminal)
curl http://localhost:5000/health
# Devrait retourner : {"status":"OK", ...}

curl http://localhost:5000/
# Devrait retourner : {"message":"🍽️ Bienvenue sur Alpha Livraison API", ...}

# 3. Arrêter le serveur
# Ctrl+C dans le terminal du serveur
```

## 📊 État actuel du projet

| Composant | État | Progression |
|-----------|------|-------------|
| Infrastructure | ✅ Complet | 100% |
| Base de données | ✅ Complet | 100% |
| Authentification | ⏳ À faire | 0% |
| API Restaurants | ⏳ À faire | 0% |
| API Commandes | ⏳ À faire | 0% |
| Paiements Mobile Money | ⏳ À faire | 0% |
| Tracking temps réel | 🟡 Partiel | 30% |
| Bot Telegram | ⏳ À faire | 0% |
| Frontend connecté | ⏳ À faire | 0% |

**Progression globale : 25%**

## 🎯 Prochaines étapes (Étape 3)

### ÉTAPE 3 : Authentification JWT (2 jours)

#### À créer :

1. **Middlewares** (`src/middlewares/`)
   - `auth.js` - Vérification JWT
   - `validate.js` - Validation données
   - `errorHandler.js` - Gestion erreurs

2. **Services** (`src/services/`)
   - `AuthService.js` - Logique auth
   - `TokenService.js` - Gestion tokens

3. **Controllers** (`src/controllers/`)
   - `authController.js` - Handlers routes auth

4. **Utils** (`src/utils/`)
   - `validators.js` - Schémas Joi
   - `helpers.js` - Fonctions helper

#### Endpoints à implémenter :

```javascript
POST   /api/auth/register
POST   /api/auth/login
POST   /api/auth/logout
POST   /api/auth/refresh
GET    /api/auth/me
PUT    /api/auth/profile
POST   /api/auth/change-password
```

#### Tests à faire :

```bash
# Inscription
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"firstName":"John","lastName":"Doe","email":"john@example.com","phone":"+22997000000","password":"password123"}'

# Connexion
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john@example.com","password":"password123"}'

# Profil (avec token)
curl http://localhost:5000/api/auth/me \
  -H "Authorization: Bearer VOTRE_TOKEN"
```

## 📝 Commandes utiles

```bash
# Développement avec auto-reload
npm run dev

# Production
npm start

# Linter
npm run lint

# Formater le code
npm run format

# Tests (quand implémentés)
npm test
```

## 🔑 Variables d'environnement importantes

Pour l'instant, seules ces variables sont nécessaires :

```env
NODE_ENV=development
PORT=5000
JWT_SECRET=changez_cette_valeur_en_production
```

Les autres variables seront nécessaires aux étapes suivantes :
- Telegram (Étape 9)
- Paiements (Étape 7)
- Notifications (Étape 8)

## 🐛 Résolution de problèmes

### Le serveur ne démarre pas
```bash
# Vérifier que le port 5000 est libre
lsof -i :5000

# Tuer le processus si nécessaire
kill -9 PID
```

### Erreur SQLite
```bash
# Supprimer et recréer la base
rm database.sqlite
npm run dev
```

### Erreur de dépendances
```bash
# Réinstaller les modules
rm -rf node_modules package-lock.json
npm install
```

## 📖 Documentation

- **README.md** - Documentation générale
- **QUICKSTART.md** - Ce fichier (guide rapide)
- **.env.example** - Variables d'environnement
- **Logs** - Disponibles dans `logs/all.log` et `logs/error.log`

## 🎉 Félicitations !

Vous avez maintenant :
- ✅ Un serveur Express fonctionnel
- ✅ Une base de données SQLite configurée
- ✅ Une architecture MVC propre
- ✅ Socket.io pour le temps réel
- ✅ Un système de logging

**Prêt pour l'Étape 3 : Authentification JWT** 🔐

