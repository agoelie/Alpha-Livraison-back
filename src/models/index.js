const { sequelize } = require('../config/database');

// Importer tous les modèles
const User = require('./User');
const Restaurant = require('./Restaurant');
const MenuItem = require('./MenuItem');
const Order = require('./Order');
const OrderItem = require('./OrderItem');
const Address = require('./Address');
const Payment = require('./Payment');

// Définir les relations entre les modèles

// User relations
User.hasMany(Order, { foreignKey: 'userId', as: 'orders' });
User.hasMany(Address, { foreignKey: 'userId', as: 'addresses' });
User.hasMany(Payment, { foreignKey: 'userId', as: 'payments' });

// Restaurant relations
Restaurant.hasMany(MenuItem, { foreignKey: 'restaurantId', as: 'menuItems' });
Restaurant.hasMany(Order, { foreignKey: 'restaurantId', as: 'orders' });

// MenuItem relations
MenuItem.belongsTo(Restaurant, { foreignKey: 'restaurantId', as: 'restaurant' });
MenuItem.hasMany(OrderItem, { foreignKey: 'menuItemId', as: 'orderItems' });

// Order relations
Order.belongsTo(User, { foreignKey: 'userId', as: 'user' });
Order.belongsTo(Restaurant, { foreignKey: 'restaurantId', as: 'restaurant' });
Order.belongsTo(User, { foreignKey: 'deliveryPersonId', as: 'deliveryPerson' });
Order.hasMany(OrderItem, { foreignKey: 'orderId', as: 'items' });
Order.hasOne(Payment, { foreignKey: 'orderId', as: 'payment' });

// OrderItem relations
OrderItem.belongsTo(Order, { foreignKey: 'orderId', as: 'order' });
OrderItem.belongsTo(MenuItem, { foreignKey: 'menuItemId', as: 'menuItem' });

// Address relations
Address.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// Payment relations
Payment.belongsTo(Order, { foreignKey: 'orderId', as: 'order' });
Payment.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// Exporter tous les modèles
module.exports = {
  sequelize,
  User,
  Restaurant,
  MenuItem,
  Order,
  OrderItem,
  Address,
  Payment,
};

