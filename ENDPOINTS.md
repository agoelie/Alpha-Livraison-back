# 📡 Liste complète des Endpoints - Alpha Livraison API

**Version :** 1.0.0  
**Base URL :** `http://localhost:5000`  
**Total endpoints :** 42

---

## 🔓 Endpoints publics (15)

### Système
```
GET    /                    → Bienvenue
GET    /health              → Status de l'API
```

### Authentification (4)
```
POST   /api/auth/register          → Inscription
POST   /api/auth/login             → Connexion
POST   /api/auth/login/telegram    → Connexion Telegram
POST   /api/auth/refresh           → Rafraîchir token
```

### Restaurants (6)
```
GET    /api/restaurants                 → Liste restaurants
GET    /api/restaurants/popular         → Restaurants populaires
GET    /api/restaurants/cuisine-types   → Types de cuisine
GET    /api/restaurants/search?q=...    → Recherche
GET    /api/restaurants/:id             → Détail restaurant
GET    /api/restaurants/:id/menu        → Menu restaurant
```

### Menu Items (5)
```
GET    /api/menu-items                  → Liste plats
GET    /api/menu-items/popular          → Plats populaires
GET    /api/menu-items/categories       → Catégories
GET    /api/menu-items/search?q=...     → Recherche
GET    /api/menu-items/:id              → Détail plat
```

---

## 🔐 Endpoints protégés (27)

**Header requis :** `Authorization: Bearer <token>`

### Authentification (4)
```
POST   /api/auth/logout                 → Déconnexion
GET    /api/auth/me                     → Profil utilisateur
PUT    /api/auth/profile                → MAJ profil
POST   /api/auth/change-password        → Changer password
```

### Panier (6)
```
GET    /api/cart                        → Voir panier
POST   /api/cart/add                    → Ajouter article
POST   /api/cart/validate               → Valider panier
PUT    /api/cart/update/:menuItemId     → Modifier quantité
DELETE /api/cart/remove/:menuItemId     → Retirer article
DELETE /api/cart/clear                  → Vider panier
```

### Commandes (7)
```
POST   /api/orders                      → Créer commande
GET    /api/orders                      → Historique
GET    /api/orders/stats                → Statistiques
GET    /api/orders/:id                  → Détail commande
PUT    /api/orders/:id/cancel           → Annuler
POST   /api/orders/:id/review           → Noter
POST   /api/orders/:id/reorder          → Recommander
```

### Utilisateurs (6)
```
GET    /api/users/profile               → Profil (⚠️ À impl.)
PUT    /api/users/profile               → MAJ profil (⚠️ À impl.)
GET    /api/users/addresses             → Adresses (⚠️ À impl.)
POST   /api/users/addresses             → Ajouter adresse (⚠️ À impl.)
PUT    /api/users/addresses/:id         → MAJ adresse (⚠️ À impl.)
DELETE /api/users/addresses/:id         → Supprimer adresse (⚠️ À impl.)
```

---

## 👑 Endpoints Admin (10)

**Rôles autorisés :** admin, restaurant_manager

### Restaurants (3)
```
POST   /api/admin/restaurants           → Créer restaurant
PUT    /api/admin/restaurants/:id       → Modifier
DELETE /api/admin/restaurants/:id       → Supprimer (soft)
```

### Menu Items (3)
```
POST   /api/admin/menu-items            → Créer plat
PUT    /api/admin/menu-items/:id        → Modifier
DELETE /api/admin/menu-items/:id        → Supprimer (soft)
```

### Commandes (3)
```
GET    /api/admin/orders                → Toutes les commandes
PUT    /api/admin/orders/:id/status     → Changer statut
PUT    /api/admin/orders/:id/assign-delivery → Assigner livreur
```

---

## 📦 Paiements (À implémenter - Étape 6)

```
POST   /api/payments/initiate           → Initier paiement (⚠️)
POST   /api/payments/verify             → Vérifier (⚠️)
POST   /api/payments/webhook            → Webhook provider (⚠️)
GET    /api/payments/history            → Historique (⚠️)
```

---

## 📍 Tracking (Partiel - Étape 7)

```
GET    /api/tracking/:orderId           → Infos tracking (⚠️)
POST   /api/tracking/location           → MAJ position (⚠️)
GET    /api/tracking/eta/:orderId       → ETA (⚠️)
```

**WebSocket :** ✅ Handlers créés mais pas testés

---

## 🔍 Filtres et query params

### Restaurants
```
?page=1                  # Pagination
?limit=10                # Résultats par page
?cuisineType=beninese    # Type de cuisine
?city=Cotonou            # Ville
?isOpen=true             # Ouvert
?minRating=4.5           # Note min
?maxDeliveryFee=500      # Frais max
?search=burger           # Recherche
?sortBy=rating           # Tri
?sortOrder=DESC          # Ordre
```

### Menu Items
```
?category=Plat principal
?restaurantId=uuid
?minPrice=2000
?maxPrice=5000
?isPopular=true
?search=pizza
```

### Orders
```
?page=1
?limit=10
?status=delivered
```

### Admin Orders
```
?status=pending
?restaurantId=uuid
```

---

## 🎨 Format des réponses

### Succès
```json
{
  "success": true,
  "message": "Message optionnel",
  "data": {...},
  "pagination": {...}  // Si applicable
}
```

### Erreur
```json
{
  "success": false,
  "message": "Message d'erreur",
  "errors": [...]  // Si validation
}
```

### Pagination
```json
{
  "pagination": {
    "total": 50,
    "page": 1,
    "limit": 10,
    "totalPages": 5
  }
}
```

---

## 🔐 Autorisation

### Niveaux d'accès

| Route | Public | Customer | Delivery | Manager | Admin |
|-------|--------|----------|----------|---------|-------|
| Auth | ✅ | ✅ | ✅ | ✅ | ✅ |
| Restaurants | ✅ | ✅ | ✅ | ✅ | ✅ |
| Menu | ✅ | ✅ | ✅ | ✅ | ✅ |
| Cart | ❌ | ✅ | ❌ | ❌ | ✅ |
| Orders | ❌ | ✅ | ✅ | ❌ | ✅ |
| Admin Restaurants | ❌ | ❌ | ❌ | ❌ | ✅ |
| Admin Menu | ❌ | ❌ | ❌ | ✅ | ✅ |
| Admin Orders | ❌ | ❌ | ❌ | ❌ | ✅ |

---

## 🧪 Tests

```bash
# Auth
./test-auth.sh

# Restaurants
./test-restaurants.sh

# Commandes
./test-orders.sh

# Ou manuellement
curl http://localhost:5000/api/restaurants
```

---

## 📚 Documentation détaillée

- [AUTH.md](./docs/AUTH.md) - Authentification JWT
- [RESTAURANTS_API.md](./docs/RESTAURANTS_API.md) - Restaurants & Menu
- [ORDERS_API.md](./docs/ORDERS_API.md) - Commandes & Panier
- [PROGRESS.md](./PROGRESS.md) - Progression du projet

---

## 🚀 Démarrage rapide

```bash
# 1. Installer
npm install

# 2. Configurer
cp .env.example .env

# 3. Créer données
npm run seed

# 4. Démarrer
npm run dev

# 5. Tester
curl http://localhost:5000/health
```

---

## 📊 Codes HTTP

| Code | Signification |
|------|---------------|
| 200 | OK |
| 201 | Créé |
| 400 | Requête invalide |
| 401 | Non authentifié |
| 403 | Accès refusé |
| 404 | Non trouvé |
| 500 | Erreur serveur |
| 501 | Non implémenté |

---

Dernière mise à jour : 9 octobre 2025

