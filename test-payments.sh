#!/bin/bash

# Script de test du système de paiement
API_URL="http://localhost:5000"

echo "🧪 TESTS SYSTÈME DE PAIEMENT"
echo "============================="
echo ""

# Connexion
echo "🔑 Connexion..."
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

echo "✅ Connecté"
echo ""

# Test 1: Méthodes de paiement
echo "1️⃣  GET /api/payments/methods"
echo "------------------------------"
curl -s "$API_URL/api/payments/methods" | python3 -m json.tool
echo -e "\n"

# Test 2: Créer une commande
echo "2️⃣  Création d'une commande de test..."
echo "---------------------------------------"

# Ajouter au panier
MENU_ID=$(curl -s "$API_URL/api/menu-items/popular" | python3 -c "import sys, json; print(json.load(sys.stdin)['data']['menuItems'][0]['id'])" 2>/dev/null)

curl -s -X POST "$API_URL/api/cart/add" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"menuItemId\":\"$MENU_ID\",\"quantity\":2}" > /dev/null

# Créer la commande
ORDER_RESPONSE=$(curl -s -X POST "$API_URL/api/orders" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "deliveryAddress": {
      "street": "Rue de Test",
      "city": "Cotonou",
      "district": "Test",
      "phone": "+22997654321"
    },
    "paymentMethod": "mtn_money",
    "notes": "Commande de test paiement"
  }')

ORDER_ID=$(echo "$ORDER_RESPONSE" | python3 -c "import sys, json; print(json.load(sys.stdin)['data']['order']['id'])" 2>/dev/null)
ORDER_NUMBER=$(echo "$ORDER_RESPONSE" | python3 -c "import sys, json; print(json.load(sys.stdin)['data']['order']['orderNumber'])" 2>/dev/null)

echo "✅ Commande créée: $ORDER_NUMBER"
echo ""

# Test 3: Initier le paiement
echo "3️⃣  POST /api/payments/initiate"
echo "--------------------------------"
PAYMENT_RESPONSE=$(curl -s -X POST "$API_URL/api/payments/initiate" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"orderId\":\"$ORDER_ID\"}")

echo "$PAYMENT_RESPONSE" | python3 -m json.tool | head -30

PAYMENT_ID=$(echo "$PAYMENT_RESPONSE" | python3 -c "import sys, json; print(json.load(sys.stdin)['data']['payment']['id'])" 2>/dev/null)
PAYMENT_URL=$(echo "$PAYMENT_RESPONSE" | python3 -c "import sys, json; print(json.load(sys.stdin)['data'].get('paymentUrl', 'N/A'))" 2>/dev/null)
SIMULATION=$(echo "$PAYMENT_RESPONSE" | python3 -c "import sys, json; print(json.load(sys.stdin)['data'].get('simulationMode', False))" 2>/dev/null)

echo ""
echo "💰 Payment ID: $PAYMENT_ID"
echo "🔗 Payment URL: $PAYMENT_URL"
echo "🧪 Simulation Mode: $SIMULATION"
echo ""

# Test 4: Simuler paiement (si mode simulation)
if [ "$SIMULATION" = "True" ]; then
  echo "4️⃣  POST /api/payments/simulate (SUCCESS)"
  echo "------------------------------------------"
  curl -s -X POST "$API_URL/api/payments/simulate/$PAYMENT_ID" \
    -H "Authorization: Bearer $TOKEN" \
    -H "Content-Type: application/json" \
    -d '{"success": true}' | python3 -m json.tool | head -20
  echo -e "\n"
fi

# Test 5: Vérifier le paiement
echo "5️⃣  GET /api/payments/verify/:id"
echo "----------------------------------"
curl -s "$API_URL/api/payments/verify/$PAYMENT_ID" \
  -H "Authorization: Bearer $TOKEN" | python3 -m json.tool | head -20
echo -e "\n"

# Test 6: Historique paiements
echo "6️⃣  GET /api/payments/history"
echo "------------------------------"
curl -s "$API_URL/api/payments/history" \
  -H "Authorization: Bearer $TOKEN" | python3 -m json.tool | head -30
echo -e "\n"

# Test 7: Vérifier que la commande est payée
echo "7️⃣  GET /api/orders/:id (vérifier statut)"
echo "------------------------------------------"
curl -s "$API_URL/api/orders/$ORDER_ID" \
  -H "Authorization: Bearer $TOKEN" | python3 -m json.tool | grep -A2 -B2 "paymentStatus"
echo -e "\n"

echo "✅ Tests terminés !"
echo ""
echo "📝 Résumé:"
echo "   Order ID: $ORDER_ID"
echo "   Order Number: $ORDER_NUMBER"
echo "   Payment ID: $PAYMENT_ID"
echo ""
echo "💡 En mode simulation, le paiement est automatiquement simulé."
echo "💡 En production avec FedaPay configuré, l'utilisateur sera redirigé vers:"
echo "   $PAYMENT_URL"

