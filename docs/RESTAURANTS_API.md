# 🍽️ API Restaurants & Menu - Alpha Livraison

## Vue d'ensemble

Cette API permet de gérer les restaurants, menus et plats de la plateforme Alpha Livraison.

---

## Endpoints Publics

### Restaurants

#### 1. Liste des restaurants

**GET** `/api/restaurants`

Récupérer tous les restaurants avec filtres et pagination.

**Query Parameters :**
```
page         - Numéro de page (défaut: 1)
limit        - Résultats par page (défaut: 10)
cuisineType  - Type de cuisine (beninese, international, fast-food, healthy, etc.)
city         - Ville (Cotonou, Calavi, Porto-Novo)
isOpen       - Ouvert maintenant (true/false)
minRating    - Note minimale (0-5)
maxDeliveryFee - Frais de livraison max en FCFA
search       - Recherche textuelle (nom, description)
sortBy       - Trier par (createdAt, rating, deliveryFee, deliveryTime)
sortOrder    - Ordre (ASC, DESC)
```

**Exemple :**
```bash
GET /api/restaurants?city=Cotonou&minRating=4.5&limit=5
```

**Réponse (200) :**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "name": "Mama Africa",
      "slug": "mama-africa",
      "description": "Cuisine béninoise authentique...",
      "cuisineType": "beninese",
      "rating": 4.8,
      "deliveryFee": 500,
      "deliveryTime": "25-35 min",
      "city": "Cotonou",
      "isOpen": true,
      "menuItems": [...]  // 5 plats populaires
    }
  ],
  "pagination": {
    "total": 50,
    "page": 1,
    "limit": 5,
    "totalPages": 10
  }
}
```

---

#### 2. Détail d'un restaurant

**GET** `/api/restaurants/:id`

**Réponse (200) :**
```json
{
  "success": true,
  "data": {
    "restaurant": {
      "id": "uuid",
      "name": "Mama Africa",
      "cuisineType": "beninese",
      "rating": 4.8,
      "totalReviews": 245,
      "deliveryFee": 500,
      "deliveryTime": "25-35 min",
      "minOrderAmount": 2000,
      "address": "Avenue Steinmetz, Cotonou",
      "phone": "+22997111111",
      "openingHours": {...},
      "menuItems": [...]  // Tous les plats disponibles
    }
  }
}
```

---

#### 3. Menu d'un restaurant

**GET** `/api/restaurants/:id/menu`

**Query Parameters :**
```
category  - Catégorie (Plat principal, Dessert, Boisson, etc.)
minPrice  - Prix minimum en FCFA
maxPrice  - Prix maximum en FCFA
search    - Recherche dans le menu
```

**Réponse (200) :**
```json
{
  "success": true,
  "data": {
    "restaurantId": "uuid",
    "menuItems": [...],
    "groupedMenu": {
      "Plat principal": [...],
      "Dessert": [...],
      "Boisson": [...]
    }
  }
}
```

---

#### 4. Rechercher des restaurants

**GET** `/api/restaurants/search?q=burger`

**Réponse (200) :**
```json
{
  "success": true,
  "data": {
    "restaurants": [...],
    "count": 5
  }
}
```

---

#### 5. Restaurants populaires

**GET** `/api/restaurants/popular?limit=10`

Retourne les restaurants les mieux notés.

---

#### 6. Types de cuisine disponibles

**GET** `/api/restaurants/cuisine-types`

**Réponse (200) :**
```json
{
  "success": true,
  "data": {
    "cuisineTypes": [
      "beninese",
      "international",
      "fast-food",
      "asian",
      "european",
      "healthy"
    ]
  }
}
```

---

### Menu Items

#### 1. Liste des plats

**GET** `/api/menu-items`

**Query Parameters :**
```
page         - Numéro de page
limit        - Résultats par page
category     - Catégorie du plat
restaurantId - Filtrer par restaurant
minPrice     - Prix minimum
maxPrice     - Prix maximum
isPopular    - Plats populaires uniquement (true/false)
search       - Recherche textuelle
```

**Réponse (200) :**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "name": "Pâte avec sauce d'arachide",
      "description": "...",
      "price": 3500,
      "category": "Plat principal",
      "isPopular": true,
      "rating": 4.9,
      "soldCount": 456,
      "restaurant": {
        "id": "uuid",
        "name": "Mama Africa",
        "deliveryFee": 500
      }
    }
  ],
  "pagination": {...}
}
```

---

#### 2. Détail d'un plat

**GET** `/api/menu-items/:id`

---

#### 3. Rechercher des plats

**GET** `/api/menu-items/search?q=burger&city=Cotonou`

---

#### 4. Plats populaires

**GET** `/api/menu-items/popular?limit=10&city=Cotonou`

---

#### 5. Catégories de plats

**GET** `/api/menu-items/categories`

**Réponse (200) :**
```json
{
  "success": true,
  "data": {
    "categories": [
      "Plat principal",
      "Entrée",
      "Dessert",
      "Boisson",
      "Accompagnement"
    ]
  }
}
```

---

## Endpoints Admin

**Authentification requise :** `Authorization: Bearer <token>`
**Rôles autorisés :** admin, restaurant_manager

### Restaurants

#### 1. Créer un restaurant

**POST** `/api/admin/restaurants`

**Body :**
```json
{
  "name": "Nouveau Restaurant",
  "description": "Description...",
  "cuisineType": "beninese",
  "deliveryFee": 500,
  "deliveryTime": "30-40 min",
  "minOrderAmount": 2000,
  "address": "Adresse complète",
  "city": "Cotonou",
  "phone": "+22997000000",
  "email": "contact@restaurant.com"
}
```

**Réponse (201) :**
```json
{
  "success": true,
  "message": "Restaurant créé avec succès",
  "data": {
    "restaurant": {...}
  }
}
```

---

#### 2. Mettre à jour un restaurant

**PUT** `/api/admin/restaurants/:id`

---

#### 3. Supprimer un restaurant

**DELETE** `/api/admin/restaurants/:id`

Soft delete (isActive = false)

---

### Menu Items

#### 1. Créer un plat

**POST** `/api/admin/menu-items`

**Body :**
```json
{
  "restaurantId": "uuid",
  "name": "Nouveau plat",
  "description": "Description...",
  "price": 4500,
  "category": "Plat principal",
  "preparationTime": 20,
  "isPopular": false,
  "tags": ["Végétarien", "Épicé"],
  "ingredients": ["Ingrédient 1", "Ingrédient 2"]
}
```

---

#### 2. Mettre à jour un plat

**PUT** `/api/admin/menu-items/:id`

---

#### 3. Supprimer un plat

**DELETE** `/api/admin/menu-items/:id`

---

## Structure des données

### Restaurant

```typescript
{
  id: UUID,
  name: string,
  slug: string,
  description: string,
  cuisineType: enum,
  logo: string (URL),
  coverImage: string (URL),
  rating: decimal(3,2),
  totalReviews: integer,
  deliveryFee: integer (FCFA),
  deliveryTime: string,
  minOrderAmount: integer (FCFA),
  isActive: boolean,
  isOpen: boolean,
  openingHours: JSON,
  address: string,
  city: enum (Cotonou, Calavi, Porto-Novo),
  latitude: decimal,
  longitude: decimal,
  phone: string,
  email: string,
  tags: JSON array,
  createdAt: datetime,
  updatedAt: datetime
}
```

### MenuItem

```typescript
{
  id: UUID,
  restaurantId: UUID,
  name: string,
  slug: string,
  description: string,
  price: integer (FCFA),
  image: string (URL),
  category: string,
  isAvailable: boolean,
  isPopular: boolean,
  preparationTime: integer (minutes),
  calories: integer,
  ingredients: JSON array,
  allergens: JSON array,
  tags: JSON array,
  rating: decimal(3,2),
  totalReviews: integer,
  soldCount: integer,
  createdAt: datetime,
  updatedAt: datetime
}
```

---

## Types de cuisine

- `beninese` - Cuisine béninoise
- `international` - Cuisine internationale
- `fast-food` - Fast food
- `healthy` - Healthy food
- `desserts` - Desserts
- `african` - Cuisine africaine
- `asian` - Cuisine asiatique
- `european` - Cuisine européenne
- `american` - Cuisine américaine

---

## Données de test

La base de données contient des données de test :

**Restaurants (5) :**
1. Mama Africa (Béninoise)
2. Burger Palace (Fast Food)
3. Sushi Tokyo (Asiatique)
4. La Villa (Italien)
5. Healthy Bowl (Healthy)

**Menu Items (12 plats)** répartis entre les restaurants

**Admin :**
- Email: `admin@alphalivraison.com`
- Password: `admin123`

---

## Tester l'API

### Script de test automatique

```bash
./test-restaurants.sh
```

### Tests manuels

```bash
# Démarrer le serveur
npm run dev

# Liste des restaurants
curl http://localhost:5000/api/restaurants

# Restaurants populaires
curl http://localhost:5000/api/restaurants/popular

# Recherche
curl "http://localhost:5000/api/restaurants/search?q=burger"

# Menu d'un restaurant (remplacer {id})
curl http://localhost:5000/api/restaurants/{id}/menu

# Plats populaires
curl http://localhost:5000/api/menu-items/popular

# Admin - Créer un restaurant (avec token)
curl -X POST http://localhost:5000/api/admin/restaurants \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"Test Restaurant",...}'
```

---

## Codes d'erreur

| Code | Description |
|------|-------------|
| 200 | Succès |
| 201 | Créé avec succès |
| 400 | Requête invalide |
| 401 | Non authentifié |
| 403 | Accès refusé |
| 404 | Ressource non trouvée |
| 500 | Erreur serveur |

---

## Prochaines étapes

- [ ] Upload d'images (Cloudinary/AWS S3)
- [ ] Filtres géographiques (distance)
- [ ] Recommandations personnalisées
- [ ] Système de favoris
- [ ] Avis et notes clients
- [ ] Analytics restaurants

