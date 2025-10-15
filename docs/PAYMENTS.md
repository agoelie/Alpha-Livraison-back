# 💳 API Paiements - Alpha Livraison

## Vue d'ensemble

Système de paiement intégré avec **FedaPay** pour supporter Mobile Money (MTN, Moov) et cartes bancaires.

---

## 🏦 Méthodes de paiement supportées

| Méthode | ID | Provider | Disponible | Frais |
|---------|-----|----------|------------|-------|
| MTN Mobile Money | `mtn_money` | FedaPay | ✅ | 0% |
| Moov Money | `moov_money` | FedaPay | ✅ | 0% |
| Carte bancaire | `card` | FedaPay | ✅ | 0% |
| PayPal | `paypal` | - | ❌ | - |
| Espèces | `cash` | - | ✅ | 0% |

---

## 📡 Endpoints

### 1. Méthodes disponibles

**GET** `/api/payments/methods`

**Query :** `?city=Cotonou` (optionnel)

**Réponse (200) :**
```json
{
  "success": true,
  "data": {
    "methods": [
      {
        "id": "mtn_money",
        "name": "MTN Mobile Money",
        "description": "Paiement sécurisé avec MTN MoMo",
        "icon": "📱",
        "available": true,
        "fees": 0,
        "processors": ["FedaPay"]
      },
      ...
    ]
  }
}
```

---

### 2. Initier un paiement

**POST** `/api/payments/initiate`

**Auth :** Requis

**Body :**
```json
{
  "orderId": "uuid"
}
```

**Processus :**
1. Récupère la commande
2. Crée un enregistrement Payment
3. Appelle FedaPay pour créer la transaction
4. Retourne l'URL de paiement

**Réponse (200) :**
```json
{
  "success": true,
  "message": "Paiement initié avec succès",
  "data": {
    "payment": {
      "id": "uuid",
      "orderId": "uuid",
      "amount": 7500,
      "method": "mtn_money",
      "status": "processing",
      "transactionId": "fedapay_transaction_id"
    },
    "paymentRequired": true,
    "paymentUrl": "https://fedapay.com/pay/...",
    "paymentToken": "token_xxx",
    "simulationMode": false
  }
}
```

**Cas spécial - Paiement cash :**
```json
{
  "success": true,
  "data": {
    "paymentRequired": false,
    "message": "Paiement en espèces à la livraison"
  }
}
```

**Cas spécial - Mode simulation :**
```json
{
  "success": true,
  "data": {
    "simulationMode": true,
    "paymentUrl": "http://localhost:3000/payment/simulation/...",
    "message": "Mode simulation - FedaPay non configuré"
  }
}
```

---

### 3. Vérifier un paiement

**GET** `/api/payments/verify/:paymentId`

**Auth :** Requis

**Réponse (200) :**
```json
{
  "success": true,
  "data": {
    "payment": {...},
    "status": "completed",
    "fedapayStatus": "approved"
  }
}
```

**Statuts possibles :**
- `pending` - En attente
- `processing` - En cours
- `completed` - Payé
- `failed` - Échoué
- `refunded` - Remboursé

---

### 4. Webhook FedaPay

**POST** `/api/payments/webhook`

**Access :** Public (vérifié par signature)

**Headers :**
```
X-FedaPay-Signature: sha256_signature
```

**Body (exemples d'événements) :**

**Transaction approuvée :**
```json
{
  "event": "transaction.approved",
  "entity": {
    "id": "transaction_id",
    "status": "approved",
    "amount": 7500,
    ...
  }
}
```

**Transaction refusée :**
```json
{
  "event": "transaction.declined",
  "entity": {
    "id": "transaction_id",
    "status": "declined",
    "reason": "Insufficient funds"
  }
}
```

**Processus webhook :**
1. Vérifie signature HMAC-SHA256
2. Récupère le paiement par transactionId
3. Met à jour status paiement
4. Met à jour status commande
5. Envoie notification utilisateur

**Réponse (200) :**
```json
{
  "received": true
}
```

---

### 5. Callback après paiement

**GET** `/api/payments/callback/:paymentId`

**Query params :**
```
?transaction_id=xxx&status=approved
```

Redirige automatiquement vers le frontend :
```
Success → /order-confirmation?paymentId=xxx&status=approved
Error   → /payment-error
```

---

### 6. Historique des paiements

**GET** `/api/payments/history`

**Auth :** Requis

**Query params :**
```
?page=1
?limit=20
?status=completed
?method=mtn_money
```

**Réponse (200) :**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "amount": 7500,
      "method": "mtn_money",
      "status": "completed",
      "transactionId": "xxx",
      "createdAt": "...",
      "order": {
        "orderNumber": "CMD-2024-XXX",
        "total": 7500,
        "status": "confirmed"
      }
    }
  ],
  "pagination": {...}
}
```

---

### 7. Simuler un paiement (dev uniquement)

**POST** `/api/payments/simulate/:paymentId`

**Auth :** Requis  
**Env :** development uniquement

**Body :**
```json
{
  "success": true  // ou false pour simuler un échec
}
```

**Réponse (200) :**
```json
{
  "success": true,
  "message": "Paiement simulé avec succès",
  "data": {
    "payment": {...}
  }
}
```

---

### 8. Rembourser (admin)

**POST** `/api/payments/refund/:orderId`

**Auth :** Admin requis

**Body :**
```json
{
  "amount": 7500,  // optionnel, total par défaut
  "reason": "Commande annulée"
}
```

**Réponse (200) :**
```json
{
  "success": true,
  "message": "Demande de remboursement enregistrée",
  "data": {
    "payment": {...},
    "note": "Le remboursement sera traité manuellement par FedaPay"
  }
}
```

> ⚠️ FedaPay ne supporte pas les remboursements automatiques. Contactez leur support.

---

## 🔄 Flux de paiement complet

### Flux standard (MTN/Moov/Card)

```
1. Client crée commande
   POST /api/orders
   ↓
2. Backend initie paiement
   POST /api/payments/initiate
   ↓
3. Backend → FedaPay API
   Crée transaction
   ↓
4. Backend ← FedaPay
   Retourne payment URL
   ↓
5. Client redirigé vers FedaPay
   window.location.href = paymentUrl
   ↓
6. Client paie sur interface FedaPay
   (Mobile Money ou carte)
   ↓
7. FedaPay → Backend Webhook
   POST /api/payments/webhook
   ↓
8. Backend met à jour order
   status: confirmed
   paymentStatus: paid
   ↓
9. FedaPay → Client (redirect)
   /api/payments/callback/:id
   ↓
10. Backend → Frontend
    Redirect /order-confirmation
```

### Flux cash

```
1. Client crée commande
   paymentMethod: "cash"
   ↓
2. Backend initie paiement
   POST /api/payments/initiate
   ↓
3. Backend marque comme payé
   payment.status = completed
   order.status = confirmed
   ↓
4. Pas de redirection
   paymentRequired: false
```

---

## 🔐 Sécurité

### Vérification signature webhook

```javascript
const crypto = require('crypto');

const signature = req.headers['x-fedapay-signature'];
const payload = JSON.stringify(req.body);

const expectedSignature = crypto
  .createHmac('sha256', WEBHOOK_SECRET)
  .update(payload)
  .digest('hex');

if (signature !== expectedSignature) {
  throw new Error('Invalid signature');
}
```

### Variables d'environnement requises

```env
FEDAPAY_API_KEY=your_api_key
FEDAPAY_SECRET_KEY=your_secret_key
FEDAPAY_WEBHOOK_SECRET=your_webhook_secret
FEDAPAY_MODE=sandbox  # ou live
```

---

## 🧪 Configuration FedaPay

### 1. Créer un compte

1. Aller sur https://fedapay.com
2. Créer un compte
3. Vérifier votre email
4. Compléter le KYC

### 2. Obtenir les clés API

1. Dashboard → Développeurs → API
2. Copier **API Key** et **Secret Key**
3. Générer un **Webhook Secret**

### 3. Configurer les webhooks

**URL du webhook :**
```
https://votre-domaine.com/api/payments/webhook
```

**Événements à écouter :**
- ✅ transaction.approved
- ✅ transaction.declined
- ✅ transaction.cancelled

### 4. Mettre à jour .env

```env
FEDAPAY_API_KEY=sk_sandbox_xxxxxxxxxxxxx
FEDAPAY_SECRET_KEY=sk_secret_xxxxxxxxxxxxx
FEDAPAY_WEBHOOK_SECRET=whsec_xxxxxxxxxxxxx
FEDAPAY_MODE=sandbox
```

---

## 🧪 Mode simulation (développement)

Si FedaPay n'est pas configuré :

1. Le système crée quand même un Payment
2. Retourne `simulationMode: true`
3. URL de simulation locale
4. Endpoint `/api/payments/simulate/:id` pour tester

**Simuler succès :**
```bash
curl -X POST /api/payments/simulate/PAYMENT_ID \
  -H "Authorization: Bearer TOKEN" \
  -d '{"success": true}'
```

**Simuler échec :**
```bash
curl -X POST /api/payments/simulate/PAYMENT_ID \
  -H "Authorization: Bearer TOKEN" \
  -d '{"success": false}'
```

---

## 💰 Structure Payment

```typescript
{
  id: UUID,
  orderId: UUID,
  userId: UUID,
  amount: integer,              // En FCFA
  method: enum,                 // mtn_money, moov_money, etc.
  status: enum,                 // pending, processing, completed, failed, refunded
  transactionId: string,        // ID FedaPay
  paymentProvider: string,      // fedapay
  phoneNumber: string,          // Numéro Mobile Money
  metadata: JSON,               // Données FedaPay
  failureReason: string,
  refundedAt: datetime,
  refundAmount: integer,
  refundReason: string,
  createdAt: datetime,
  updatedAt: datetime
}
```

---

## 🎯 Cas d'usage

### Cas 1: Paiement MTN Mobile Money

```javascript
// 1. Créer commande
const order = await createOrder({...});

// 2. Initier paiement
const { paymentUrl } = await initiatePayment(order.id);

// 3. Rediriger client
window.location.href = paymentUrl;

// 4. Client paie sur MTN
// → Entre code PIN MTN
// → Confirme paiement

// 5. Webhook reçu
// → Order.paymentStatus = "paid"
// → Order.status = "confirmed"

// 6. Client redirigé
// → /order-confirmation
```

---

### Cas 2: Paiement cash

```javascript
// 1. Créer commande avec cash
const order = await createOrder({
  paymentMethod: "cash",
  ...
});

// 2. Initier paiement
const result = await initiatePayment(order.id);

// result.paymentRequired = false
// Order est automatiquement confirmé
```

---

### Cas 3: Vérifier paiement périodiquement

```javascript
// Frontend - Polling après redirection vers paiement
const checkPayment = async (paymentId) => {
  const interval = setInterval(async () => {
    const { data } = await fetch(`/api/payments/verify/${paymentId}`);
    
    if (data.payment.status === 'completed') {
      clearInterval(interval);
      // Afficher confirmation
      showSuccessMessage();
    } else if (data.payment.status === 'failed') {
      clearInterval(interval);
      // Afficher erreur
      showErrorMessage();
    }
  }, 3000); // Vérifier toutes les 3 secondes
};
```

---

## 🔔 Événements webhook FedaPay

### transaction.approved
```json
{
  "event": "transaction.approved",
  "entity": {
    "id": "transaction_123",
    "reference": "CMD-2024-XXX",
    "amount": 7500,
    "status": "approved",
    "currency": "XOF",
    "customer": {...}
  }
}
```

**Actions backend :**
- Payment.status → completed
- Order.paymentStatus → paid
- Order.status → confirmed
- Notification client

---

### transaction.declined
```json
{
  "event": "transaction.declined",
  "entity": {
    "id": "transaction_123",
    "status": "declined",
    "reason": "Insufficient funds"
  }
}
```

**Actions backend :**
- Payment.status → failed
- Payment.failureReason → reason
- Notification client

---

### transaction.cancelled
```json
{
  "event": "transaction.cancelled",
  "entity": {
    "id": "transaction_123",
    "status": "cancelled"
  }
}
```

**Actions backend :**
- Payment.status → failed
- Notification client

---

## 🔧 Configuration

### Variables d'environnement

```env
# FedaPay
FEDAPAY_API_KEY=sk_sandbox_xxxxxxxxxxxxx
FEDAPAY_SECRET_KEY=sk_secret_xxxxxxxxxxxxx
FEDAPAY_WEBHOOK_SECRET=whsec_xxxxxxxxxxxxx
FEDAPAY_MODE=sandbox  # ou live

# URLs
API_URL=https://api.alphalivraison.com
FRONTEND_URL=https://alphalivraison.com
```

### Webhook URL

**Sandbox :** Utiliser ngrok pour tester
```bash
ngrok http 5000
# URL → https://xxx.ngrok.io/api/payments/webhook
```

**Production :**
```
https://api.alphalivraison.com/api/payments/webhook
```

---

## 🧪 Tests

### Script automatique

```bash
./test-payments.sh
```

### Tests manuels

```bash
# 1. Se connecter
TOKEN=$(curl -s -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"marie.koffi@example.com","password":"customer123"}' \
  | python3 -c "import sys, json; print(json.load(sys.stdin)['data']['accessToken'])")

# 2. Créer une commande
# (voir test-orders.sh)

# 3. Initier paiement
curl -X POST http://localhost:5000/api/payments/initiate \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"orderId":"ORDER_ID"}'

# 4. Simuler paiement (dev)
curl -X POST http://localhost:5000/api/payments/simulate/PAYMENT_ID \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"success": true}'

# 5. Vérifier
curl http://localhost:5000/api/payments/verify/PAYMENT_ID \
  -H "Authorization: Bearer $TOKEN"
```

### Tester webhook localement

```bash
# 1. Démarrer ngrok
ngrok http 5000

# 2. Configurer webhook sur FedaPay
# URL: https://xxx.ngrok.io/api/payments/webhook

# 3. Simuler webhook manuellement
curl -X POST http://localhost:5000/api/payments/webhook \
  -H "Content-Type: application/json" \
  -H "X-FedaPay-Signature: signature_test" \
  -d '{
    "event": "transaction.approved",
    "entity": {
      "id": "TRANSACTION_ID",
      "status": "approved"
    }
  }'
```

---

## 💡 Intégration frontend

### 1. Page de paiement

```javascript
// Après création de commande
const createOrderAndPay = async (orderData) => {
  // 1. Créer commande
  const orderResponse = await fetch('/api/orders', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(orderData)
  });
  
  const { order } = await orderResponse.json();
  
  // 2. Initier paiement
  const paymentResponse = await fetch('/api/payments/initiate', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ orderId: order.id })
  });
  
  const paymentData = await paymentResponse.json();
  
  // 3. Rediriger vers paiement
  if (paymentData.data.paymentRequired) {
    window.location.href = paymentData.data.paymentUrl;
  } else {
    // Paiement cash, aller à confirmation
    window.location.href = '/order-confirmation';
  }
};
```

### 2. Page de confirmation

```javascript
// /order-confirmation?paymentId=xxx&status=approved

const urlParams = new URLSearchParams(window.location.search);
const paymentId = urlParams.get('paymentId');
const status = urlParams.get('status');

if (status === 'approved') {
  // Vérifier le paiement
  const { data } = await fetch(`/api/payments/verify/${paymentId}`, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  
  if (data.payment.status === 'completed') {
    showSuccessMessage('Paiement réussi ! Votre commande est confirmée.');
  }
} else {
  showErrorMessage('Le paiement a échoué. Veuillez réessayer.');
}
```

---

## 🌍 Spécificités Mobile Money Bénin

### MTN Mobile Money

**Numéros :** `+229 XX XX XX XX`  
**Opérateur :** MTN Bénin  
**Limites :**
- Min: 100 FCFA
- Max: 500,000 FCFA/transaction
- Max: 2,000,000 FCFA/jour

**Process :**
1. Client initie paiement
2. Reçoit notification push MTN
3. Entre code PIN
4. Paiement confirmé

---

### Moov Money

**Numéros :** `+229 XX XX XX XX`  
**Opérateur :** Moov Africa Bénin  
**Limites :**
- Min: 100 FCFA
- Max: 500,000 FCFA/transaction

**Process :** Identique à MTN

---

## ⚠️ Gestion d'erreurs

### Erreurs courantes

**Paiement déjà effectué :**
```json
{
  "success": false,
  "message": "Cette commande a déjà été payée"
}
```

**Solde insuffisant :**
```json
{
  "success": false,
  "message": "Solde insuffisant"
}
```

**Transaction expirée :**
```json
{
  "success": false,
  "message": "La transaction a expiré (15 min)"
}
```

**Webhook invalide :**
```json
{
  "success": false,
  "message": "Signature de webhook invalide"
}
```

---

## 📊 Statuts de paiement

```
pending
   ↓
processing (transaction créée)
   ↓
completed ✅ (approved)
   OU
failed ❌ (declined/cancelled)
   OU
refunded 💰 (remboursement)
```

---

## 🔍 Logs

Tous les événements sont loggés :

```
✅ Payment initiated via FedaPay for order CMD-2024-XXX
✅ Payment approved for order CMD-2024-XXX
⚠️  Payment declined for order CMD-2024-XXX
🔄 Refund requested for order CMD-2024-XXX
```

Voir : `logs/all.log` et `logs/error.log`

---

## 🚀 Déploiement

### Passer en production

1. **Obtenir les clés production FedaPay**
   ```env
   FEDAPAY_MODE=live
   FEDAPAY_API_KEY=sk_live_xxxxx
   ```

2. **Configurer webhook production**
   ```
   URL: https://api.alphalivraison.com/api/payments/webhook
   ```

3. **Tester en sandbox d'abord !**
   - Utiliser les numéros de test FedaPay
   - Vérifier tous les scénarios

4. **Activer en live**
   - Mode live uniquement quand tout est testé
   - Commencer avec petites transactions

---

## 📖 Ressources

- [FedaPay Documentation](https://docs.fedapay.com)
- [FedaPay Dashboard](https://dashboard.fedapay.com)
- [Support FedaPay](mailto:support@fedapay.com)

---

## 🎁 Alternative : Paiement manuel

Si FedaPay n'est pas encore configuré, les clients peuvent :

1. Choisir "Espèces" à la commande
2. Payer à la livraison
3. Ou transférer manuellement et envoyer preuve

---

Dernière mise à jour : 9 octobre 2025

