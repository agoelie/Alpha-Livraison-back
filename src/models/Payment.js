const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Payment = sequelize.define('Payment', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  orderId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'orders',
      key: 'id',
    },
  },
  userId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id',
    },
  },
  amount: {
    type: DataTypes.INTEGER, // En FCFA
    allowNull: false,
  },
  method: {
    type: DataTypes.ENUM('mtn_money', 'moov_money', 'card', 'paypal', 'cash'),
    allowNull: false,
  },
  status: {
    type: DataTypes.ENUM('pending', 'processing', 'completed', 'failed', 'refunded'),
    defaultValue: 'pending',
  },
  transactionId: {
    type: DataTypes.STRING, // ID de transaction de FedaPay ou autre
    unique: true,
    allowNull: true,
  },
  paymentProvider: {
    type: DataTypes.STRING, // FedaPay, MTN, Moov, etc.
    allowNull: true,
  },
  phoneNumber: {
    type: DataTypes.STRING, // Numéro Mobile Money
    allowNull: true,
  },
  metadata: {
    type: DataTypes.JSON, // Données supplémentaires du provider
    defaultValue: {},
  },
  failureReason: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  refundedAt: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  refundAmount: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  refundReason: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
}, {
  tableName: 'payments',
  timestamps: true,
});

module.exports = Payment;

