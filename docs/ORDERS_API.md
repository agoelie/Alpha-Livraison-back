# 🛒 API Commandes & Panier - Alpha Livraison

## Vue d'ensemble

Cette API gère le panier d'achat et le système de commandes complet.

---

## 📦 Panier (Cart)

**Authentification requise** pour toutes les routes.

### 1. Voir le panier

**GET** `/api/cart`

**Réponse (200) :**
```json
{
  "success": true,
  "data": {
    "items": [
      {
        "menuItemId": "uuid",
        "name": "Pâte avec sauce d'arachide",
        "price": 3500,
        "quantity": 2,
        "specialInstructions": "Pas trop épicé",
        "image": "url",
        "menuItem": {
          "id": "uuid",
          "restaurant": {
            "id": "uuid",
            "name": "Mama Africa",
            "deliveryFee": 500
          }
        }
      }
    ],
    "restaurantId": "uuid",
    "subtotal": 7000,
    "deliveryFee": 500,
    "total": 7500,
    "itemCount": 2
  }
}
```

---

### 2. Ajouter au panier

**POST** `/api/cart/add`

**Body :**
```json
{
  "menuItemId": "uuid",
  "quantity": 2,
  "specialInstructions": "Pas trop épicé"
}
```

**Validations :**
- menuItemId: UUID valide requis
- quantity: 1-50 (défaut: 1)
- specialInstructions: max 500 caractères

**Règles :**
- ⚠️ Un seul restaurant par panier
- ⚠️ Le plat doit être disponible
- ⚠️ Le restaurant doit être ouvert

**Réponse (200) :**
```json
{
  "success": true,
  "message": "Article ajouté au panier",
  "data": {...}
}
```

**Erreurs :**
```json
{
  "success": false,
  "message": "Vous ne pouvez commander que dans un seul restaurant à la fois..."
}
```

---

### 3. Modifier la quantité

**PUT** `/api/cart/update/:menuItemId`

**Body :**
```json
{
  "quantity": 3
}
```

Si `quantity = 0`, l'article est retiré.

---

### 4. Retirer du panier

**DELETE** `/api/cart/remove/:menuItemId`

---

### 5. Vider le panier

**DELETE** `/api/cart/clear`

---

### 6. Valider le panier

**POST** `/api/cart/validate`

Vérifie avant de passer commande :
- Panier non vide
- Plats toujours disponibles
- Prix inchangés
- Montant minimum respecté

---

## 📋 Commandes (Orders)

### 1. Créer une commande

**POST** `/api/orders`

Crée une commande à partir du panier.

**Body :**
```json
{
  "deliveryAddress": {
    "street": "Rue 123, Maison 45",
    "city": "Cotonou",
    "district": "Haie Vive",
    "phone": "+22997654321",
    "instructions": "Sonner 2 fois",
    "latitude": 6.3703,
    "longitude": 2.3912
  },
  "paymentMethod": "mtn_money",
  "notes": "Livraison rapide svp",
  "scheduledDeliveryTime": "2024-10-09T18:00:00Z",
  "loyaltyPointsToUse": 100
}
```

**Validations :**
- deliveryAddress: Objet complet requis
- paymentMethod: mtn_money | moov_money | card | paypal | cash
- loyaltyPointsToUse: Doit être <= points disponibles

**Processus :**
1. Valide le panier
2. Génère numéro de commande (CMD-2024-XXXXXX)
3. Calcule points de fidélité gagnés
4. Crée Order + OrderItems
5. Déduit points utilisés
6. Vide le panier

**Réponse (201) :**
```json
{
  "success": true,
  "message": "Commande créée avec succès",
  "data": {
    "order": {
      "id": "uuid",
      "orderNumber": "CMD-2024-A1B2C3",
      "status": "pending",
      "total": 7500,
      "loyaltyPointsEarned": 70,
      "items": [...],
      "restaurant": {...}
    }
  }
}
```

---

### 2. Historique des commandes

**GET** `/api/orders`

**Query Parameters :**
```
page   - Numéro de page (défaut: 1)
limit  - Résultats par page (défaut: 10)
status - Filtrer par statut
```

**Réponse (200) :**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "orderNumber": "CMD-2024-A1B2C3",
      "status": "delivered",
      "total": 7500,
      "createdAt": "2024-10-09T14:30:00Z",
      "restaurant": {
        "name": "Mama Africa",
        "logo": "url"
      },
      "items": [...],
      "payment": {
        "status": "paid",
        "method": "mtn_money"
      }
    }
  ],
  "pagination": {...}
}
```

---

### 3. Détail d'une commande

**GET** `/api/orders/:id`

**Réponse (200) :**
```json
{
  "success": true,
  "data": {
    "order": {
      "id": "uuid",
      "orderNumber": "CMD-2024-A1B2C3",
      "status": "delivering",
      "subtotal": 7000,
      "deliveryFee": 500,
      "total": 7500,
      "deliveryAddress": {...},
      "user": {
        "firstName": "Marie",
        "lastName": "Koffi",
        "phone": "+22997654321"
      },
      "restaurant": {
        "name": "Mama Africa",
        "phone": "+22997111111",
        "address": "Avenue Steinmetz"
      },
      "deliveryPerson": {
        "firstName": "Koffi",
        "lastName": "Mensah",
        "phone": "+22997999999"
      },
      "items": [
        {
          "name": "Pâte avec sauce d'arachide",
          "quantity": 2,
          "unitPrice": 3500,
          "totalPrice": 7000
        }
      ]
    }
  }
}
```

---

### 4. Annuler une commande

**PUT** `/api/orders/:id/cancel`

**Body :**
```json
{
  "reason": "Je ne suis plus disponible"
}
```

**Conditions :**
- Statut: `pending`, `confirmed` ou `preparing`
- Après ce stade, annulation impossible

**Réponse (200) :**
```json
{
  "success": true,
  "message": "Commande annulée avec succès",
  "data": {...}
}
```

**Erreur (400) :**
```json
{
  "success": false,
  "message": "Cette commande ne peut plus être annulée"
}
```

---

### 5. Noter une commande

**POST** `/api/orders/:id/review`

**Body :**
```json
{
  "rating": 5,
  "review": "Excellent service !"
}
```

**Conditions :**
- Statut: `delivered` uniquement
- Pas encore notée

**Processus :**
1. Met à jour la commande (rating, review, status = completed)
2. Recalcule la note du restaurant
3. Ajoute les points de fidélité gagnés à l'utilisateur

**Réponse (200) :**
```json
{
  "success": true,
  "message": "Merci pour votre avis !",
  "data": {...}
}
```

---

### 6. Recommander

**POST** `/api/orders/:id/reorder`

Ajoute tous les articles d'une commande précédente au panier.

**Réponse (200) :**
```json
{
  "success": true,
  "message": "Articles ajoutés au panier",
  "data": {
    "items": [...],
    "total": 7500
  }
}
```

---

### 7. Statistiques

**GET** `/api/orders/stats`

**Réponse (200) :**
```json
{
  "success": true,
  "data": {
    "totalOrders": 47,
    "completedOrders": 45,
    "totalSpent": 345000,
    "averageOrderValue": 7666
  }
}
```

---

## 🔐 Routes Admin

### 1. Toutes les commandes

**GET** `/api/admin/orders`

**Query Parameters :**
```
page         - Pagination
limit        - Résultats par page
status       - Filtrer par statut
restaurantId - Filtrer par restaurant
```

**Réponse (200) :**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "orderNumber": "CMD-2024-A1B2C3",
      "status": "delivering",
      "total": 7500,
      "user": {
        "firstName": "Marie",
        "phone": "+22997654321"
      },
      "restaurant": {
        "name": "Mama Africa"
      },
      "deliveryPerson": {
        "firstName": "Koffi"
      },
      "items": [...]
    }
  ],
  "pagination": {...}
}
```

---

### 2. Mettre à jour le statut

**PUT** `/api/admin/orders/:id/status`

**Body :**
```json
{
  "status": "preparing"
}
```

**Statuts valides :**
- `pending` - En attente
- `confirmed` - Confirmée
- `preparing` - En préparation
- `ready` - Prête
- `delivering` - En livraison
- `delivered` - Livrée
- `completed` - Terminée (avec avis)
- `cancelled` - Annulée

---

### 3. Assigner un livreur

**PUT** `/api/admin/orders/:id/assign-delivery`

**Body :**
```json
{
  "deliveryPersonId": "uuid"
}
```

Change automatiquement le statut à `ready`.

---

## 🎯 Workflow d'une commande

```
1. Client ajoute items → PANIER
2. Client valide panier → VALIDATION
3. Client crée commande → ORDER (status: pending)
4. Restaurant confirme → status: confirmed
5. Restaurant prépare → status: preparing
6. Commande prête → status: ready
7. Admin assigne livreur → deliveryPersonId set
8. Livreur récupère → status: delivering
9. Client reçoit → status: delivered
10. Client note → status: completed + loyalty points
```

---

## 💰 Calculs automatiques

### Subtotal
```
subtotal = Σ(item.price × item.quantity)
```

### Total
```
total = subtotal + deliveryFee - discount
```

### Points de fidélité
```
pointsEarned = floor(total / 1000) × 10
Exemple: 7500 FCFA → 70 points
```

### Réduction
```
loyaltyPointsToUse FCFA de réduction
1 point = 1 FCFA
```

---

## 🧪 Tests

### Flux complet

```bash
# 1. Se connecter
TOKEN=$(curl -s -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"marie.koffi@example.com","password":"customer123"}' \
  | python3 -c "import sys, json; print(json.load(sys.stdin)['data']['accessToken'])")

# 2. Voir restaurants
curl -H "Authorization: Bearer $TOKEN" \
  http://localhost:5000/api/restaurants/popular

# 3. Ajouter au panier
curl -X POST http://localhost:5000/api/cart/add \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"menuItemId":"MENU_ID","quantity":2}'

# 4. Voir le panier
curl -H "Authorization: Bearer $TOKEN" \
  http://localhost:5000/api/cart

# 5. Passer commande
curl -X POST http://localhost:5000/api/orders \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "deliveryAddress": {
      "street": "Rue 123",
      "city": "Cotonou",
      "phone": "+22997654321"
    },
    "paymentMethod": "mtn_money"
  }'

# 6. Voir les commandes
curl -H "Authorization: Bearer $TOKEN" \
  http://localhost:5000/api/orders
```

### Script automatique

```bash
./test-orders.sh
```

---

## 🚫 Erreurs courantes

### Panier vide
```json
{
  "success": false,
  "message": "Votre panier est vide"
}
```

### Restaurant différent
```json
{
  "success": false,
  "message": "Vous ne pouvez commander que dans un seul restaurant à la fois..."
}
```

### Plat indisponible
```json
{
  "success": false,
  "message": "Le plat \"...\" n'est plus disponible"
}
```

### Montant minimum
```json
{
  "success": false,
  "message": "Le montant minimum de commande pour ce restaurant est de 2000 FCFA"
}
```

### Annulation impossible
```json
{
  "success": false,
  "message": "Cette commande ne peut plus être annulée"
}
```

### Points insuffisants
```json
{
  "success": false,
  "message": "Points de fidélité insuffisants"
}
```

---

## 💡 Cas d'usage

### Cas 1: Première commande

```javascript
// 1. Récupérer les restaurants
GET /api/restaurants

// 2. Voir le menu
GET /api/restaurants/{id}/menu

// 3. Ajouter plats
POST /api/cart/add {"menuItemId": "...", "quantity": 2}
POST /api/cart/add {"menuItemId": "...", "quantity": 1}

// 4. Vérifier le panier
GET /api/cart

// 5. Passer commande
POST /api/orders {...}
```

---

### Cas 2: Recommander

```javascript
// 1. Voir historique
GET /api/orders

// 2. Recommander une commande précédente
POST /api/orders/{id}/reorder

// 3. Le panier est rempli automatiquement
GET /api/cart

// 4. Modifier si besoin et commander
POST /api/orders {...}
```

---

### Cas 3: Annuler une commande

```javascript
// 1. Voir mes commandes
GET /api/orders

// 2. Annuler (si statut le permet)
PUT /api/orders/{id}/cancel {"reason": "..."}

// Points de fidélité utilisés sont remboursés
```

---

### Cas 4: Noter une commande

```javascript
// 1. Commande livrée
status = "delivered"

// 2. Noter
POST /api/orders/{id}/review {
  "rating": 5,
  "review": "Excellent !"
}

// 3. Points de fidélité ajoutés
// 4. Note du restaurant mise à jour
// 5. Statut → "completed"
```

---

## 📊 Structure des données

### Cart (en mémoire)

```typescript
{
  items: [
    {
      menuItemId: UUID,
      name: string,
      price: integer,
      quantity: integer,
      specialInstructions: string,
      image: string
    }
  ],
  restaurantId: UUID | null,
  subtotal: integer,
  deliveryFee: integer,
  total: integer,
  itemCount: integer
}
```

### Order (base de données)

```typescript
{
  id: UUID,
  orderNumber: string,          // CMD-2024-XXXXXX
  userId: UUID,
  restaurantId: UUID,
  deliveryPersonId: UUID | null,
  status: enum,
  paymentStatus: enum,
  paymentMethod: enum,
  subtotal: integer,
  deliveryFee: integer,
  discount: integer,
  total: integer,
  deliveryAddress: JSON,
  scheduledDeliveryTime: datetime | null,
  estimatedDeliveryTime: datetime | null,
  actualDeliveryTime: datetime | null,
  notes: string,
  rating: integer (1-5) | null,
  review: string | null,
  cancellationReason: string | null,
  loyaltyPointsEarned: integer,
  loyaltyPointsUsed: integer,
  createdAt: datetime,
  updatedAt: datetime
}
```

---

## 🔄 États de commande

| Statut | Description | Actions possibles |
|--------|-------------|-------------------|
| `pending` | En attente de confirmation | Annuler |
| `confirmed` | Confirmée par restaurant | Annuler |
| `preparing` | En préparation | Annuler |
| `ready` | Prête pour livraison | - |
| `delivering` | En cours de livraison | - |
| `delivered` | Livrée | Noter |
| `completed` | Terminée avec avis | - |
| `cancelled` | Annulée | - |

---

## 📱 Intégration frontend

```javascript
// Exemple d'utilisation dans le frontend

// 1. Ajouter au panier
const addToCart = async (menuItemId, quantity) => {
  const response = await fetch('/api/cart/add', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ menuItemId, quantity })
  });
  
  const data = await response.json();
  updateCartUI(data.data);
};

// 2. Passer commande
const createOrder = async (deliveryAddress, paymentMethod) => {
  const response = await fetch('/api/orders', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      deliveryAddress,
      paymentMethod
    })
  });
  
  const data = await response.json();
  if (data.success) {
    // Rediriger vers page de paiement
    window.location.href = `/payment/${data.data.order.id}`;
  }
};
```

---

## 🎁 Programme de fidélité

### Gagner des points

Chaque commande rapporte des points :
```
7500 FCFA → 70 points
10000 FCFA → 100 points
```

### Utiliser des points

1 point = 1 FCFA de réduction

```json
{
  "loyaltyPointsToUse": 500  // 500 FCFA de réduction
}
```

Points déduits lors de la commande, remboursés si annulation.

---

## 🧪 Données de test

Après `npm run seed` :

**Utilisateurs :**
- Admin: admin@alphalivraison.com / admin123
- Client 1: marie.koffi@example.com / customer123 (1500 pts)
- Client 2: jean.akpovi@example.com / customer123 (500 pts)
- Livreur: koffi.mensah@alphalivraison.com / delivery123

**Commandes :**
- 3 commandes de test (delivered, delivering, confirmed)

**Pour tester :**
```bash
# Se connecter en tant que Marie
curl -X POST http://localhost:5000/api/auth/login \
  -d '{"email":"marie.koffi@example.com","password":"customer123"}'

# Voir ses commandes
curl -H "Authorization: Bearer TOKEN" \
  http://localhost:5000/api/orders
```

---

## ⚡ Optimisations

### Panier en mémoire vs Redis

**Actuellement : Map JavaScript** (en mémoire)
- ✅ Simple, pas de dépendances
- ✅ Rapide
- ❌ Perd le panier si serveur redémarre
- ❌ Ne scale pas (multi-serveurs)

**Production : Redis** (recommandé)
- ✅ Persistant
- ✅ Scalable
- ✅ TTL automatique (expire après 24h)
- ❌ Dépendance externe

Pour migrer vers Redis :
```javascript
// src/config/redis.js
const redis = require('redis');
const client = redis.createClient({...});

// Dans CartService
const cart = await client.get(`cart:${userId}`);
await client.set(`cart:${userId}`, JSON.stringify(cart), 'EX', 86400);
```

---

## 🚀 Prochaines étapes

- [ ] Notifications lors changement de statut
- [ ] Calcul ETA avec Google Maps
- [ ] Panier partagé (commande en groupe)
- [ ] Favoris (save cart for later)
- [ ] Codes promo
- [ ] Livraison programmée
- [ ] Historique modifications commande

---

## 📖 Voir aussi

- [AUTH.md](./AUTH.md) - Authentification
- [RESTAURANTS_API.md](./RESTAURANTS_API.md) - Restaurants & Menu
- [PAYMENTS.md](./PAYMENTS.md) - Paiements (à venir)

