# 🔐 Documentation d'authentification - Alpha Livraison API

## Vue d'ensemble

L'API utilise **JWT (JSON Web Tokens)** pour l'authentification. Deux types de tokens sont utilisés :

- **Access Token** : Validité 7 jours, utilisé pour les requêtes API
- **Refresh Token** : Validité 30 jours, utilisé pour renouveler l'access token

---

## Endpoints

### 1. Inscription

**POST** `/api/auth/register`

Créer un nouveau compte utilisateur.

**Body :**
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john.doe@example.com",
  "phone": "+22997123456",
  "password": "password123",
  "role": "customer" // optionnel: customer, delivery_person, restaurant_manager
}
```

**Réponse (201) :**
```json
{
  "success": true,
  "message": "Inscription réussie",
  "data": {
    "user": { ... },
    "accessToken": "eyJhbGc...",
    "refreshToken": "eyJhbGc..."
  }
}
```

**Validations :**
- `firstName`: 2-50 caractères
- `lastName`: 2-50 caractères
- `email`: Format email valide
- `phone`: Format `+229XXXXXXXX` (8 chiffres après +229)
- `password`: Minimum 6 caractères

---

### 2. Connexion

**POST** `/api/auth/login`

Connexion avec email et mot de passe.

**Body :**
```json
{
  "email": "john.doe@example.com",
  "password": "password123"
}
```

**Réponse (200) :**
```json
{
  "success": true,
  "message": "Connexion réussie",
  "data": {
    "user": { ... },
    "accessToken": "eyJhbGc...",
    "refreshToken": "eyJhbGc..."
  }
}
```

---

### 3. Connexion Telegram

**POST** `/api/auth/login/telegram`

Connexion ou inscription via Telegram.

**Body :**
```json
{
  "telegramId": "123456789",
  "telegramUsername": "johndoe" // optionnel
}
```

**Réponse (200) :**
```json
{
  "success": true,
  "message": "Connexion réussie",
  "data": {
    "user": { ... },
    "accessToken": "eyJhbGc...",
    "refreshToken": "eyJhbGc...",
    "isNewUser": false
  }
}
```

---

### 4. Rafraîchir le token

**POST** `/api/auth/refresh`

Obtenir un nouveau access token avec le refresh token.

**Body :**
```json
{
  "refreshToken": "eyJhbGc..."
}
```

**Réponse (200) :**
```json
{
  "success": true,
  "message": "Tokens rafraîchis avec succès",
  "data": {
    "user": { ... },
    "accessToken": "eyJhbGc...",
    "refreshToken": "eyJhbGc..."
  }
}
```

---

### 5. Déconnexion

**POST** `/api/auth/logout`

**Headers :** `Authorization: Bearer <access_token>`

**Réponse (200) :**
```json
{
  "success": true,
  "message": "Déconnexion réussie"
}
```

> ℹ️ La déconnexion supprime les tokens côté client. Pas de blacklist côté serveur pour l'instant.

---

### 6. Profil utilisateur

**GET** `/api/auth/me`

Obtenir le profil de l'utilisateur connecté.

**Headers :** `Authorization: Bearer <access_token>`

**Réponse (200) :**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "firstName": "John",
      "lastName": "Doe",
      "email": "john.doe@example.com",
      "phone": "+22997123456",
      "role": "customer",
      "telegramId": null,
      "loyaltyPoints": 0,
      "isActive": true,
      "createdAt": "2024-10-09T...",
      "updatedAt": "2024-10-09T..."
    }
  }
}
```

---

### 7. Mettre à jour le profil

**PUT** `/api/auth/profile`

**Headers :** `Authorization: Bearer <access_token>`

**Body :**
```json
{
  "firstName": "Jean",
  "lastName": "Dupont",
  "phone": "+22997654321",
  "profilePicture": "https://example.com/photo.jpg"
}
```

**Réponse (200) :**
```json
{
  "success": true,
  "message": "Profil mis à jour avec succès",
  "data": {
    "user": { ... }
  }
}
```

---

### 8. Changer le mot de passe

**POST** `/api/auth/change-password`

**Headers :** `Authorization: Bearer <access_token>`

**Body :**
```json
{
  "currentPassword": "oldpass123",
  "newPassword": "newpass456",
  "confirmPassword": "newpass456"
}
```

**Réponse (200) :**
```json
{
  "success": true,
  "message": "Mot de passe changé avec succès"
}
```

---

## Codes d'erreur

| Code | Message | Description |
|------|---------|-------------|
| 400 | Erreur de validation | Données invalides dans la requête |
| 401 | Non authentifié | Token manquant ou invalide |
| 401 | Token expiré | Access token expiré, utiliser refresh |
| 403 | Accès refusé | Permissions insuffisantes |
| 404 | Route non trouvée | Endpoint inexistant |
| 500 | Erreur serveur | Erreur interne |

---

## Utilisation

### 1. Inscription/Connexion

```bash
# Inscription
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "phone": "+22997123456",
    "password": "password123"
  }'

# Sauvegarder le token
TOKEN="eyJhbGc..."
```

### 2. Requêtes authentifiées

```bash
# Toutes les requêtes protégées nécessitent le header:
curl http://localhost:5000/api/auth/me \
  -H "Authorization: Bearer $TOKEN"
```

### 3. Rafraîchissement automatique

```javascript
// Frontend - Intercepteur Axios
axios.interceptors.response.use(
  response => response,
  async error => {
    if (error.response?.status === 401 && error.response?.data?.code === 'TOKEN_EXPIRED') {
      // Rafraîchir le token
      const { data } = await axios.post('/api/auth/refresh', {
        refreshToken: localStorage.getItem('refreshToken')
      });
      
      // Sauvegarder les nouveaux tokens
      localStorage.setItem('accessToken', data.data.accessToken);
      localStorage.setItem('refreshToken', data.data.refreshToken);
      
      // Réessayer la requête originale
      error.config.headers['Authorization'] = `Bearer ${data.data.accessToken}`;
      return axios(error.config);
    }
    return Promise.reject(error);
  }
);
```

---

## Middleware

### authenticate

Protège les routes nécessitant une authentification.

```javascript
const { authenticate } = require('../middlewares/auth');

router.get('/protected', authenticate, controller);
```

### authorize

Restreint l'accès par rôle.

```javascript
const { authenticate, authorize } = require('../middlewares/auth');

// Uniquement pour les admins
router.delete('/users/:id', authenticate, authorize('admin'), controller);

// Admins et managers
router.get('/dashboard', authenticate, authorize('admin', 'restaurant_manager'), controller);
```

### optionalAuth

Authentification optionnelle (ajoute req.user si token présent).

```javascript
const { optionalAuth } = require('../middlewares/auth');

router.get('/products', optionalAuth, controller);
// req.user sera défini si token valide, undefined sinon
```

---

## Sécurité

### Hashing des mots de passe

Les mots de passe sont automatiquement hashés avec **bcryptjs** (10 rounds de salt) via un hook Sequelize.

### Protection CSRF

Les tokens JWT sont stateless, pas de cookies = pas de CSRF.

### Rate Limiting

```javascript
// À implémenter dans les prochaines étapes
const rateLimit = require('express-rate-limit');

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 tentatives max
  message: 'Trop de tentatives, réessayez plus tard'
});

router.post('/login', authLimiter, controller);
```

---

## Tests

Exécuter les tests automatiques :

```bash
./test-auth.sh
```

Tests manuels :

```bash
# 1. Inscription
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"firstName":"Test","lastName":"User","email":"test@example.com","phone":"+22997000000","password":"test123"}'

# 2. Connexion
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"test123"}'

# 3. Profil
TOKEN="votre_token"
curl http://localhost:5000/api/auth/me \
  -H "Authorization: Bearer $TOKEN"
```

---

## Prochaines étapes

- [ ] Blacklist de tokens pour la déconnexion
- [ ] Vérification email (envoi de code)
- [ ] Réinitialisation de mot de passe
- [ ] Authentification 2FA (optionnelle)
- [ ] Limitation de tentatives de connexion
- [ ] Logs de sécurité (tentatives échouées)



