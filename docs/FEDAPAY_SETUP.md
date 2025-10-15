# 🔧 Guide de configuration FedaPay - Alpha Livraison

## Qu'est-ce que FedaPay ?

**FedaPay** est un agrégateur de paiement pour l'Afrique de l'Ouest qui permet d'accepter :
- 📱 Mobile Money (MTN, Moov, Orange, etc.)
- 💳 Cartes bancaires (Visa, Mastercard)
- 🌍 Paiements internationaux

**Site officiel :** https://fedapay.com

---

## 🚀 Étape 1 : Créer un compte FedaPay

### 1.1 Inscription

1. Aller sur https://fedapay.com
2. Cliquer sur "Créer un compte"
3. Remplir le formulaire :
   - Nom de l'entreprise : **Alpha Livraison**
   - Email professionnel
   - Téléphone : +229XXXXXXXX
   - Mot de passe sécurisé

### 1.2 Vérification email

1. Vérifier votre boîte email
2. Cliquer sur le lien de confirmation
3. Se connecter au dashboard

### 1.3 KYC (Know Your Customer)

Pour activer les paiements, fournir :
- ✅ Carte d'identité du gérant
- ✅ Registre de commerce (IFU)
- ✅ Justificatif de domicile
- ✅ Coordonnées bancaires

> ⏰ Validation : 24-48 heures

---

## 🔑 Étape 2 : Obtenir les clés API

### 2.1 Clés Sandbox (test)

1. Dashboard → **Développeurs** → **API Keys**
2. Mode : **Sandbox**
3. Copier :
   - **Public Key** : `pk_sandbox_xxxxxxxxxx`
   - **Secret Key** : `sk_sandbox_xxxxxxxxxx`

### 2.2 Clés Production (live)

> ⚠️ À utiliser UNIQUEMENT après tests complets !

1. Basculer en mode **Live**
2. Copier les nouvelles clés :
   - **Public Key** : `pk_live_xxxxxxxxxx`
   - **Secret Key** : `sk_live_xxxxxxxxxx`

### 2.3 Webhook Secret

1. Section **Webhooks**
2. Créer un nouveau webhook
3. Générer le secret : `whsec_xxxxxxxxxx`

---

## 🔗 Étape 3 : Configurer les webhooks

### 3.1 URL du webhook

**Développement (avec ngrok) :**
```bash
# Terminal 1 : Démarrer l'API
cd api/
npm run dev

# Terminal 2 : Démarrer ngrok
ngrok http 5000

# Copier l'URL ngrok
https://xxxx-xx-xxx-xx-xxx.ngrok-free.app
```

**URL webhook :**
```
https://xxxx-xx-xxx-xx-xxx.ngrok-free.app/api/payments/webhook
```

**Production :**
```
https://api.alphalivraison.com/api/payments/webhook
```

### 3.2 Événements à souscrire

Dans le dashboard FedaPay, activer :

- ✅ `transaction.approved` - Paiement réussi
- ✅ `transaction.declined` - Paiement refusé
- ✅ `transaction.cancelled` - Paiement annulé
- ✅ `transaction.pending` - En attente (optionnel)

---

## ⚙️ Étape 4 : Configurer le backend

### 4.1 Mettre à jour .env

```env
# FEDAPAY SANDBOX
FEDAPAY_API_KEY=sk_sandbox_xxxxxxxxxxxxxxxxxx
FEDAPAY_SECRET_KEY=your_secret_key
FEDAPAY_WEBHOOK_SECRET=whsec_xxxxxxxxxxxxxxxxxx
FEDAPAY_MODE=sandbox

# URLs
API_URL=https://xxxx.ngrok-free.app
FRONTEND_URL=http://localhost:3000
```

### 4.2 Redémarrer le serveur

```bash
npm run dev
```

Le serveur devrait afficher :
```
✅ FedaPay configured in sandbox mode
```

---

## 🧪 Étape 5 : Tester en sandbox

### 5.1 Numéros de test FedaPay

**MTN Mobile Money (test) :**
- ✅ Succès : `+22997000001` à `+22997000009`
- ❌ Échec : `+22997000010`

**Moov Money (test) :**
- ✅ Succès : `+22996000001` à `+22996000009`
- ❌ Échec : `+22996000010`

**Cartes bancaires (test) :**
- ✅ Succès :
  ```
  Numéro: 4111 1111 1111 1111
  CVV: 123
  Date: 12/25
  ```
- ❌ Échec :
  ```
  Numéro: 4000 0000 0000 0002
  ```

### 5.2 Scénario de test complet

```bash
# 1. Créer une commande
curl -X POST http://localhost:5000/api/orders \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "deliveryAddress": {
      "phone": "+22997000001"  # Numéro de test
    },
    "paymentMethod": "mtn_money"
  }'

# 2. Initier paiement
curl -X POST http://localhost:5000/api/payments/initiate \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"orderId":"ORDER_ID"}'

# 3. Ouvrir l'URL de paiement dans le navigateur
# → Interface FedaPay s'affiche
# → Entrer code PIN: 0000 (test)
# → Paiement confirmé

# 4. Vérifier le webhook reçu
# Logs: "✅ Payment approved for order..."

# 5. Vérifier la commande
curl http://localhost:5000/api/orders/ORDER_ID \
  -H "Authorization: Bearer $TOKEN"
# paymentStatus devrait être "paid"
```

---

## 🔥 Étape 6 : Mode simulation (sans FedaPay)

Si vous n'avez pas encore configuré FedaPay :

### 6.1 Le système fonctionne quand même !

- ✅ Crée le Payment en DB
- ✅ Retourne URL de simulation
- ✅ Endpoint `/api/payments/simulate/:id` disponible

### 6.2 Tester avec simulation

```bash
# 1. Créer commande + initier paiement
# (comme ci-dessus)

# 2. Simuler succès
curl -X POST http://localhost:5000/api/payments/simulate/PAYMENT_ID \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"success": true}'

# 3. Vérifier que order.paymentStatus = "paid"
```

---

## 📈 Étape 7 : Passer en production

### 7.1 Vérifications avant mise en production

- ✅ Tests complets en sandbox
- ✅ Tous les webhooks fonctionnent
- ✅ KYC validé par FedaPay
- ✅ Domaine HTTPS configuré
- ✅ Logs de production actifs

### 7.2 Basculer en live

```env
# .env PRODUCTION
FEDAPAY_API_KEY=sk_live_xxxxxxxxxxxxxxxxxx
FEDAPAY_SECRET_KEY=your_live_secret
FEDAPAY_WEBHOOK_SECRET=whsec_live_xxxxxxxxx
FEDAPAY_MODE=live

API_URL=https://api.alphalivraison.com
FRONTEND_URL=https://alphalivraison.com
```

### 7.3 Mettre à jour webhook

Dashboard FedaPay → Webhooks → Éditer :
```
URL: https://api.alphalivraison.com/api/payments/webhook
```

---

## 💰 Frais FedaPay

### Commission

**FedaPay prend :**
- Mobile Money : **1.5% + 25 FCFA** par transaction
- Cartes bancaires : **2.9% + 100 FCFA**

**Exemple :**
- Commande : 7500 FCFA
- Frais FedaPay (Mobile Money) : ~138 FCFA
- Vous recevez : ~7362 FCFA

### Paiements

- Transfert hebdomadaire vers votre compte bancaire
- Minimum de paiement : 10,000 FCFA
- Délai : 7 jours après transaction

---

## 🆘 Dépannage

### Erreur : "Invalid API key"

```bash
# Vérifier que la clé est correcte
echo $FEDAPAY_API_KEY

# Doit commencer par:
# sk_sandbox_ (sandbox)
# sk_live_ (production)
```

### Webhook ne fonctionne pas

```bash
# 1. Vérifier ngrok
curl https://xxx.ngrok-free.app/api/payments/webhook

# 2. Vérifier les logs
tail -f logs/all.log

# 3. Tester manuellement
curl -X POST http://localhost:5000/api/payments/webhook \
  -d '{"event":"transaction.approved","entity":{"id":"test"}}'
```

### Paiement bloqué

1. Vérifier les limites Mobile Money
2. Vérifier le solde du client
3. Contacter support FedaPay si problème

---

## 📞 Support

**FedaPay :**
- Email : support@fedapay.com
- Téléphone : +229 XX XX XX XX
- Chat : dashboard.fedapay.com

**Documentation :**
- https://docs.fedapay.com
- https://github.com/fedapay

---

## ✅ Checklist

Avant de lancer en production :

- [ ] Compte FedaPay créé et vérifié
- [ ] KYC validé
- [ ] Clés API copiées dans .env
- [ ] Webhook configuré et testé
- [ ] Tests sandbox réussis
- [ ] Numéros de test validés
- [ ] Scénarios d'échec testés
- [ ] Logs de production actifs
- [ ] Domaine HTTPS configuré
- [ ] Support client informé

---

Bonne chance avec l'intégration ! 🚀

