#!/bin/bash

# Script de test de l'API Restaurants & Menu
API_URL="http://localhost:5000"

echo "🧪 TESTS API RESTAURANTS & MENU"
echo "================================"
echo ""

# Test 1: Liste restaurants
echo "1️⃣  GET /api/restaurants"
curl -s "$API_URL/api/restaurants" -w "\nStatus: %{http_code}\n" | head -20
echo -e "\n"

# Test 2: Restaurant par ID (à remplacer avec un vrai ID après le premier test)
echo "2️⃣  GET /api/restaurants/popular"
curl -s "$API_URL/api/restaurants/popular" -w "\nStatus: %{http_code}\n" | head -20
echo -e "\n"

# Test 3: Types de cuisine
echo "3️⃣  GET /api/restaurants/cuisine-types"
curl -s "$API_URL/api/restaurants/cuisine-types" -w "\nStatus: %{http_code}\n"
echo -e "\n"

# Test 4: Menu items populaires
echo "4️⃣  GET /api/menu-items/popular"
curl -s "$API_URL/api/menu-items/popular" -w "\nStatus: %{http_code}\n" | head -20
echo -e "\n"

# Test 5: Catégories menu
echo "5️⃣  GET /api/menu-items/categories"
curl -s "$API_URL/api/menu-items/categories" -w "\nStatus: %{http_code}\n"
echo -e "\n"

echo "✅ Tests terminés!"

