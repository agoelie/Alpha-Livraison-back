const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Order = sequelize.define('Order', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  orderNumber: {
    type: DataTypes.STRING,
    unique: true,
    allowNull: false,
  },
  userId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id',
    },
  },
  restaurantId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'restaurants',
      key: 'id',
    },
  },
  deliveryPersonId: {
    type: DataTypes.UUID,
    allowNull: true,
    references: {
      model: 'users',
      key: 'id',
    },
  },
  status: {
    type: DataTypes.ENUM(
      'pending',
      'confirmed',
      'preparing',
      'ready',
      'delivering',
      'delivered',
      'completed',
      'cancelled'
    ),
    defaultValue: 'pending',
  },
  paymentStatus: {
    type: DataTypes.ENUM('pending', 'paid', 'failed', 'refunded'),
    defaultValue: 'pending',
  },
  paymentMethod: {
    type: DataTypes.ENUM('mtn_money', 'moov_money', 'card', 'paypal', 'cash'),
    allowNull: false,
  },
  subtotal: {
    type: DataTypes.INTEGER, // Prix des articles en FCFA
    allowNull: false,
  },
  deliveryFee: {
    type: DataTypes.INTEGER, // Frais de livraison en FCFA
    allowNull: false,
  },
  discount: {
    type: DataTypes.INTEGER, // Réduction en FCFA
    defaultValue: 0,
  },
  total: {
    type: DataTypes.INTEGER, // Total en FCFA
    allowNull: false,
  },
  deliveryAddress: {
    type: DataTypes.JSON,
    allowNull: false,
    // { street, city, district, phone, instructions, latitude, longitude }
  },
  scheduledDeliveryTime: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  estimatedDeliveryTime: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  actualDeliveryTime: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  rating: {
    type: DataTypes.INTEGER,
    validate: {
      min: 1,
      max: 5,
    },
    allowNull: true,
  },
  review: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  cancellationReason: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  loyaltyPointsEarned: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  loyaltyPointsUsed: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
}, {
  tableName: 'orders',
  timestamps: true,
});

module.exports = Order;

