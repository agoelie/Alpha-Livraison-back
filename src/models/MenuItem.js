const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const MenuItem = sequelize.define('MenuItem', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  restaurantId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'restaurants',
      key: 'id',
    },
    onDelete: 'CASCADE',
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  slug: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  price: {
    type: DataTypes.INTEGER, // En FCFA
    allowNull: false,
  },
  image: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  category: {
    type: DataTypes.STRING, // Entrée, Plat principal, Dessert, Boisson, etc.
    allowNull: false,
  },
  isAvailable: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
  },
  isPopular: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
  preparationTime: {
    type: DataTypes.INTEGER, // En minutes
    defaultValue: 15,
  },
  calories: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  ingredients: {
    type: DataTypes.JSON, // Liste des ingrédients
    defaultValue: [],
  },
  allergens: {
    type: DataTypes.JSON, // Allergènes
    defaultValue: [],
  },
  tags: {
    type: DataTypes.JSON, // ex: ["Épicé", "Végétarien", "Sans gluten"]
    defaultValue: [],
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
  soldCount: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
}, {
  tableName: 'menu_items',
  timestamps: true,
});

module.exports = MenuItem;

