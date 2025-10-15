# 🤖 Guide BotFather - Créer votre bot Telegram

## Étape 1 : Créer le bot

1. **Ouvrir Telegram** sur votre téléphone ou desktop

2. **Chercher BotFather**
   - Dans la recherche, taper : `@BotFather`
   - C'est le bot officiel de Telegram (coché bleu)

3. **Démarrer la conversation**
   ```
   /start
   ```

4. **Créer un nouveau bot**
   ```
   /newbot
   ```

5. **Choisir un nom d'affichage**
   ```
   BotFather: Alright, a new bot. How are we going to call it?
   Vous: Alpha Livraison
   ```

6. **Choisir un username**
   ```
   BotFather: Good. Now let's choose a username for your bot.
   Vous: AlphaLivraisonBot
   
   ⚠️ Doit finir par 'bot'
   ⚠️ Doit être unique
   ```

7. **Récupérer le token**
   ```
   BotFather: Done! Congratulations on your new bot.
   
   Use this token to access the HTTP API:
   1234567890:ABCdefGHIjklMNOpqrsTUVwxyz-123456
   ```

   **⚠️ IMPORTANT : Ne jamais partager ce token !**

---

## Étape 2 : Configurer le bot

### Définir une description

```
/setdescription
→ Sélectionner votre bot
→ Envoyer:

Commandez vos repas préférés directement depuis Telegram !

🍽️ +50 restaurants à Cotonou, Calavi et Porto-Novo
🚚 Livraison en 30-45 minutes
💳 Paiement Mobile Money (MTN, Moov)
🎁 Programme de fidélité

Tapez /start pour commencer !
```

### Définir un texte "À propos"

```
/setabouttext
→ Sélectionner votre bot
→ Envoyer:

Alpha Livraison - Service de livraison de repas au Bénin.
Livraison rapide à Cotonou, Calavi et Porto-Novo.
Support: +229 90 00 00 00
```

### Ajouter une photo de profil

```
/setuserpic
→ Sélectionner votre bot
→ Envoyer la photo (logo Alpha Livraison)
```

### Définir les commandes

```
/setcommands
→ Sélectionner votre bot
→ Envoyer:

start - Démarrer le bot
menu - Voir les restaurants
cart - Mon panier
orders - Mes commandes
track - Suivre une commande
profile - Mon profil
help - Aide
```

---

## Étape 3 : Configurer le backend

### Copier le token dans .env

```bash
cd /home/elikane/AlphaLivraison/api
nano .env
```

Ajouter :
```env
TELEGRAM_BOT_TOKEN=1234567890:ABCdefGHIjklMNOpqrsTUVwxyz-123456
```

### Redémarrer le serveur

```bash
npm run dev
```

Vous devriez voir :
```
🤖 Telegram bot started successfully (polling mode)
```

---

## Étape 4 : Tester

1. **Chercher votre bot** sur Telegram
   - Taper : `@AlphaLivraisonBot`
   - Ou utiliser le lien : `t.me/AlphaLivraisonBot`

2. **Cliquer "Start"** ou taper `/start`

3. **Le bot répond :**
   ```
   🎉 Bienvenue sur Alpha Livraison !
   
   Bonjour [Votre nom] !
   
   Votre compte a été créé...
   ```

4. **Tester les fonctionnalités :**
   - Cliquer "🍽️ Restaurants"
   - Parcourir le catalogue
   - Ajouter au panier
   - Passer une commande

---

## Étape 5 : Personnalisation avancée

### Activer les paiements Telegram (optionnel)

```
/mybots
→ Sélectionner votre bot
→ Payments
→ Ajouter un provider (Stripe, etc.)
```

### Activer inline mode

```
/setinline
→ Activer
→ Texte placeholder: "Chercher un restaurant..."
```

Permet de chercher avec `@AlphaLivraisonBot pizza`

### Activer les groupes

```
/setjoingroups
→ Enable

/setprivacy
→ Disable (pour lire tous les messages)
```

---

## 🔧 Commandes BotFather utiles

| Commande | Utilité |
|----------|---------|
| `/newbot` | Créer un bot |
| `/mybots` | Gérer vos bots |
| `/setname` | Changer le nom |
| `/setdescription` | Description longue |
| `/setabouttext` | Description courte |
| `/setuserpic` | Photo de profil |
| `/setcommands` | Liste des commandes |
| `/deletebot` | Supprimer un bot |
| `/token` | Régénérer le token |
| `/revoke` | Révoquer le token |
| `/setinline` | Activer inline mode |
| `/setjoingroups` | Autoriser les groupes |

---

## ⚠️ Sécurité

### Protéger le token

**✅ Faire :**
- Stocker dans `.env`
- Ajouter `.env` au `.gitignore`
- Ne jamais commiter

**❌ Ne pas faire :**
- Partager publiquement
- Commiter dans Git
- Envoyer par email

### Régénérer si compromis

```
/mybots
→ Sélectionner bot
→ API Token
→ Revoke current token
→ Generate new token
```

---

## 📱 Lien du bot

Une fois créé, partagez :

**Lien direct :**
```
https://t.me/AlphaLivraisonBot
```

**QR Code :**
- Générer sur : https://t.me/AlphaLivraisonBot
- Scanner pour ouvrir

**Dans votre app/site :**
```html
<a href="https://t.me/AlphaLivraisonBot?start=promo">
  Commander sur Telegram
</a>
```

---

## ✅ Checklist

- [ ] Bot créé avec BotFather
- [ ] Token copié
- [ ] Description ajoutée
- [ ] Photo de profil uploadée
- [ ] Commandes configurées
- [ ] Token dans .env
- [ ] Backend redémarré
- [ ] Bot testé avec /start
- [ ] Flux complet testé
- [ ] Lien partagé

---

**Votre bot est prêt ! 🎉**

Prochain : Tester toutes les fonctionnalités

