const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Restaurant = sequelize.define('Restaurant', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  slug: {
    type: DataTypes.STRING,
    unique: true,
    allowNull: false,
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  cuisineType: {
    type: DataTypes.ENUM(
      'beninese',
      'international',
      'fast-food',
      'healthy',
      'desserts',
      'african',
      'asian',
      'european',
      'american'
    ),
    allowNull: false,
  },
  logo: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  coverImage: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  rating: {
    type: DataTypes.DECIMAL(3, 2),
    defaultValue: 0,
    validate: {
      min: 0,
      max: 5,
    },
  },
  totalReviews: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  deliveryFee: {
    type: DataTypes.INTEGER, // En FCFA
    allowNull: false,
    defaultValue: 500,
  },
  deliveryTime: {
    type: DataTypes.STRING, // ex: "25-35 min"
    defaultValue: '30-45 min',
  },
  minOrderAmount: {
    type: DataTypes.INTEGER, // En FCFA
    defaultValue: 2000,
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
  },
  isOpen: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
  },
  openingHours: {
    type: DataTypes.JSON, // Stocker les horaires d'ouverture
    defaultValue: {
      monday: { open: '08:00', close: '22:00' },
      tuesday: { open: '08:00', close: '22:00' },
      wednesday: { open: '08:00', close: '22:00' },
      thursday: { open: '08:00', close: '22:00' },
      friday: { open: '08:00', close: '22:00' },
      saturday: { open: '09:00', close: '23:00' },
      sunday: { open: '09:00', close: '21:00' },
    },
  },
  address: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  city: {
    type: DataTypes.ENUM('Cotonou', 'Calavi', 'Porto-Novo'),
    allowNull: false,
  },
  latitude: {
    type: DataTypes.DECIMAL(10, 8),
    allowNull: true,
  },
  longitude: {
    type: DataTypes.DECIMAL(11, 8),
    allowNull: true,
  },
  phone: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  email: {
    type: DataTypes.STRING,
    validate: {
      isEmail: true,
    },
  },
  tags: {
    type: DataTypes.JSON, // ex: ["Halal", "Végétarien", "Livraison rapide"]
    defaultValue: [],
  },
}, {
  tableName: 'restaurants',
  timestamps: true,
});

module.exports = Restaurant;

