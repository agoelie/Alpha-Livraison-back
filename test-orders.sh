#!/bin/bash

# Script de test complet du système de commandes
API_URL="http://localhost:5000"

echo "🧪 TESTS SYSTÈME DE COMMANDES & PANIER"
echo "======================================"
echo ""

# Connexion client
echo "🔑 Connexion du client..."
LOGIN_RESPONSE=$(curl -s -X POST "$API_URL/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "marie.koffi@example.com",
    "password": "customer123"
  }')

TOKEN=$(echo "$LOGIN_RESPONSE" | python3 -c "import sys, json; print(json.load(sys.stdin)['data']['accessToken'])" 2>/dev/null)

if [ -z "$TOKEN" ]; then
  echo "❌ Erreur de connexion"
  exit 1
fi

echo "✅ Connecté avec succès"
echo ""

# Test 1: Panier vide
echo "1️⃣  GET /api/cart (panier vide)"
echo "--------------------------------"
curl -s "$API_URL/api/cart" \
  -H "Authorization: Bearer $TOKEN" | python3 -m json.tool
echo -e "\n"

# Test 2: Ajouter au panier
echo "2️⃣  POST /api/cart/add (ajouter plat)"
echo "---------------------------------------"
MENU_ITEM_ID=$(curl -s "$API_URL/api/menu-items/popular" | python3 -c "import sys, json; print(json.load(sys.stdin)['data']['menuItems'][0]['id'])" 2>/dev/null)

curl -s -X POST "$API_URL/api/cart/add" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{
    \"menuItemId\": \"$MENU_ITEM_ID\",
    \"quantity\": 2,
    \"specialInstructions\": \"Pas trop épicé\"
  }" | python3 -m json.tool | head -40
echo -e "\n"

# Test 3: Voir le panier
echo "3️⃣  GET /api/cart (avec items)"
echo "--------------------------------"
curl -s "$API_URL/api/cart" \
  -H "Authorization: Bearer $TOKEN" | python3 -m json.tool | head -30
echo -e "\n"

# Test 4: Valider le panier
echo "4️⃣  POST /api/cart/validate"
echo "----------------------------"
curl -s -X POST "$API_URL/api/cart/validate" \
  -H "Authorization: Bearer $TOKEN" | python3 -m json.tool
echo -e "\n"

# Test 5: Créer une commande
echo "5️⃣  POST /api/orders (créer commande)"
echo "--------------------------------------"
ORDER_RESPONSE=$(curl -s -X POST "$API_URL/api/orders" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "deliveryAddress": {
      "street": "Rue 123, Maison 45",
      "city": "Cotonou",
      "district": "Haie Vive",
      "phone": "+22997654321",
      "instructions": "Sonner 2 fois"
    },
    "paymentMethod": "mtn_money",
    "notes": "Livraison rapide svp"
  }')

echo "$ORDER_RESPONSE" | python3 -m json.tool | head -40
ORDER_ID=$(echo "$ORDER_RESPONSE" | python3 -c "import sys, json; print(json.load(sys.stdin)['data']['order']['id'])" 2>/dev/null)
echo -e "\n"

# Test 6: Historique des commandes
echo "6️⃣  GET /api/orders (historique)"
echo "---------------------------------"
curl -s "$API_URL/api/orders" \
  -H "Authorization: Bearer $TOKEN" | python3 -m json.tool | head -30
echo -e "\n"

# Test 7: Détail d'une commande
echo "7️⃣  GET /api/orders/:id (détail)"
echo "---------------------------------"
curl -s "$API_URL/api/orders/$ORDER_ID" \
  -H "Authorization: Bearer $TOKEN" | python3 -m json.tool | head -30
echo -e "\n"

# Test 8: Statistiques utilisateur
echo "8️⃣  GET /api/orders/stats"
echo "--------------------------"
curl -s "$API_URL/api/orders/stats" \
  -H "Authorization: Bearer $TOKEN" | python3 -m json.tool
echo -e "\n"

# Test 9: Panier après commande (doit être vide)
echo "9️⃣  GET /api/cart (doit être vide)"
echo "-----------------------------------"
curl -s "$API_URL/api/cart" \
  -H "Authorization: Bearer $TOKEN" | python3 -m json.tool
echo -e "\n"

echo "✅ Tests du système de commandes terminés !"
echo ""
echo "💡 Order ID créé: $ORDER_ID"
echo "💡 Pour annuler:"
echo "   curl -X PUT $API_URL/api/orders/$ORDER_ID/cancel \\"
echo "     -H \"Authorization: Bearer $TOKEN\" \\"
echo "     -H \"Content-Type: application/json\" \\"
echo "     -d '{\"reason\": \"Test annulation\"}'"

