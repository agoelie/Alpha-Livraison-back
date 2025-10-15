#!/bin/bash

# Script de test de l'API d'authentification Alpha Livraison
# Usage: ./test-auth.sh

API_URL="http://localhost:5000"

echo "🧪 TESTS DE L'API D'AUTHENTIFICATION"
echo "===================================="
echo ""

# Test 1: Health check
echo "1️⃣  Test: Health Check"
echo "----------------------"
curl -s "$API_URL/health" | python3 -m json.tool
echo -e "\n"

# Test 2: Inscription
echo "2️⃣  Test: Inscription (POST /api/auth/register)"
echo "-----------------------------------------------"
REGISTER_RESPONSE=$(curl -s -X POST "$API_URL/api/auth/register" \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "Marie",
    "lastName": "Koffi",
    "email": "marie.koffi@example.com",
    "phone": "+22997654321",
    "password": "securepass123"
  }')

echo "$REGISTER_RESPONSE" | python3 -m json.tool

# Extraire le token
ACCESS_TOKEN=$(echo "$REGISTER_RESPONSE" | python3 -c "import sys, json; print(json.load(sys.stdin)['data']['accessToken'])" 2>/dev/null)
REFRESH_TOKEN=$(echo "$REGISTER_RESPONSE" | python3 -c "import sys, json; print(json.load(sys.stdin)['data']['refreshToken'])" 2>/dev/null)
echo -e "\n"

# Test 3: Login
echo "3️⃣  Test: Connexion (POST /api/auth/login)"
echo "------------------------------------------"
curl -s -X POST "$API_URL/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "marie.koffi@example.com",
    "password": "securepass123"
  }' | python3 -m json.tool
echo -e "\n"

# Test 4: Get Profile
echo "4️⃣  Test: Profil utilisateur (GET /api/auth/me)"
echo "-----------------------------------------------"
curl -s "$API_URL/api/auth/me" \
  -H "Authorization: Bearer $ACCESS_TOKEN" | python3 -m json.tool
echo -e "\n"

# Test 5: Update Profile
echo "5️⃣  Test: Mise à jour profil (PUT /api/auth/profile)"
echo "----------------------------------------------------"
curl -s -X PUT "$API_URL/api/auth/profile" \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "Marie Jeanne",
    "phone": "+22997111222"
  }' | python3 -m json.tool
echo -e "\n"

# Test 6: Validation Error
echo "6️⃣  Test: Erreur de validation"
echo "------------------------------"
curl -s -X POST "$API_URL/api/auth/register" \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "J",
    "email": "invalid",
    "password": "123"
  }' | python3 -m json.tool
echo -e "\n"

# Test 7: Invalid Token
echo "7️⃣  Test: Token invalide"
echo "-----------------------"
curl -s "$API_URL/api/auth/me" \
  -H "Authorization: Bearer invalid_token" | python3 -m json.tool
echo -e "\n"

# Test 8: Refresh Token
echo "8️⃣  Test: Rafraîchir le token (POST /api/auth/refresh)"
echo "------------------------------------------------------"
curl -s -X POST "$API_URL/api/auth/refresh" \
  -H "Content-Type: application/json" \
  -d "{\"refreshToken\": \"$REFRESH_TOKEN\"}" | python3 -m json.tool
echo -e "\n"

# Test 9: Logout
echo "9️⃣  Test: Déconnexion (POST /api/auth/logout)"
echo "--------------------------------------------"
curl -s -X POST "$API_URL/api/auth/logout" \
  -H "Authorization: Bearer $ACCESS_TOKEN" | python3 -m json.tool
echo -e "\n"

# Test 10: Route inexistante (404)
echo "🔟 Test: Route inexistante (404)"
echo "--------------------------------"
curl -s "$API_URL/api/nonexistent" | python3 -m json.tool
echo -e "\n"

echo "✅ Tests terminés !"
echo ""
echo "💡 Pour tester manuellement :"
echo "   TOKEN=\"$ACCESS_TOKEN\""
echo "   curl -H \"Authorization: Bearer \$TOKEN\" $API_URL/api/auth/me"



