const crypto = require('crypto');

/**
 * Générer un numéro de commande unique
 * Format: CMD-YYYY-XXXXXX
 */
const generateOrderNumber = () => {
  const year = new Date().getFullYear();
  const randomNum = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `CMD-${year}-${randomNum}`;
};

/**
 * Calculer les points de fidélité gagnés
 * 10 points par tranche de 1000 FCFA
 */
const calculateLoyaltyPoints = (amount) => {
  const pointsPer1000 = 10;
  return Math.floor(amount / 1000) * pointsPer1000;
};

/**
 * Calculer la distance entre deux coordonnées (en km)
 * Formule Haversine
 */
const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Rayon de la Terre en km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;
  
  return Math.round(distance * 100) / 100; // Arrondir à 2 décimales
};

/**
 * Calculer le temps de livraison estimé
 * Basé sur la distance et le temps de préparation
 */
const calculateEstimatedDeliveryTime = (distance, preparationTime = 20) => {
  const avgSpeedKmH = 20; // Vitesse moyenne du livreur (20 km/h)
  const deliveryTimeMinutes = (distance / avgSpeedKmH) * 60;
  const totalMinutes = preparationTime + deliveryTimeMinutes + 5; // +5 min de marge
  
  return Math.ceil(totalMinutes);
};

/**
 * Formater le prix en FCFA
 */
const formatPrice = (price) => {
  return new Intl.NumberFormat('fr-BJ', {
    style: 'currency',
    currency: 'XOF',
    minimumFractionDigits: 0,
  }).format(price);
};

/**
 * Valider un numéro de téléphone béninois
 */
const isValidBeninPhone = (phone) => {
  return /^\+229[0-9]{8}$/.test(phone);
};

/**
 * Générer un code de vérification (6 chiffres)
 */
const generateVerificationCode = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

/**
 * Masquer un numéro de téléphone
 * +22997123456 → +229****3456
 */
const maskPhoneNumber = (phone) => {
  if (!phone || phone.length < 8) return phone;
  return phone.slice(0, 4) + '****' + phone.slice(-4);
};

/**
 * Vérifier si un restaurant est ouvert
 */
const isRestaurantOpen = (openingHours) => {
  const now = new Date();
  const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  const currentDay = dayNames[now.getDay()];
  
  if (!openingHours || !openingHours[currentDay]) {
    return true; // Par défaut ouvert si pas d'horaires
  }
  
  const { open, close } = openingHours[currentDay];
  const currentTime = now.getHours() * 60 + now.getMinutes();
  
  const [openHour, openMin] = open.split(':').map(Number);
  const [closeHour, closeMin] = close.split(':').map(Number);
  
  const openTime = openHour * 60 + openMin;
  const closeTime = closeHour * 60 + closeMin;
  
  return currentTime >= openTime && currentTime <= closeTime;
};

module.exports = {
  generateOrderNumber,
  calculateLoyaltyPoints,
  calculateDistance,
  calculateEstimatedDeliveryTime,
  formatPrice,
  isValidBeninPhone,
  generateVerificationCode,
  maskPhoneNumber,
  isRestaurantOpen,
};

