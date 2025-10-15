const RestaurantService = require('../services/RestaurantService');
const MenuService = require('../services/MenuService');
const OrderService = require('../services/OrderService');
const { Order } = require('../models');
const { sequelize } = require('../config/database');

// ==================== RESTAURANTS ====================

/**
 * @route   POST /api/admin/restaurants
 * @desc    Créer un nouveau restaurant
 * @access  Private/Admin
 */
const createRestaurant = async (req, res, next) => {
  try {
    const restaurant = await RestaurantService.createRestaurant(req.body);

    res.status(201).json({
      success: true,
      message: 'Restaurant créé avec succès',
      data: {
        restaurant,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PUT /api/admin/restaurants/:id
 * @desc    Mettre à jour un restaurant
 * @access  Private/Admin
 */
const updateRestaurant = async (req, res, next) => {
  try {
    const restaurant = await RestaurantService.updateRestaurant(
      req.params.id,
      req.body
    );

    res.status(200).json({
      success: true,
      message: 'Restaurant mis à jour avec succès',
      data: {
        restaurant,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   DELETE /api/admin/restaurants/:id
 * @desc    Supprimer un restaurant
 * @access  Private/Admin
 */
const deleteRestaurant = async (req, res, next) => {
  try {
    const result = await RestaurantService.deleteRestaurant(req.params.id);

    res.status(200).json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    next(error);
  }
};

// ==================== MENU ITEMS ====================

/**
 * @route   POST /api/admin/menu-items
 * @desc    Créer un nouveau plat
 * @access  Private/Admin/Restaurant Manager
 */
const createMenuItem = async (req, res, next) => {
  try {
    const menuItem = await MenuService.createMenuItem(req.body);

    res.status(201).json({
      success: true,
      message: 'Plat créé avec succès',
      data: {
        menuItem,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PUT /api/admin/menu-items/:id
 * @desc    Mettre à jour un plat
 * @access  Private/Admin/Restaurant Manager
 */
const updateMenuItem = async (req, res, next) => {
  try {
    const menuItem = await MenuService.updateMenuItem(
      req.params.id,
      req.body
    );

    res.status(200).json({
      success: true,
      message: 'Plat mis à jour avec succès',
      data: {
        menuItem,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   DELETE /api/admin/menu-items/:id
 * @desc    Supprimer un plat
 * @access  Private/Admin/Restaurant Manager
 */
const deleteMenuItem = async (req, res, next) => {
  try {
    const result = await MenuService.deleteMenuItem(req.params.id);

    res.status(200).json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    next(error);
  }
};

// ==================== ORDERS ====================

/**
 * @route   GET /api/admin/orders
 * @desc    Obtenir toutes les commandes
 * @access  Private/Admin
 */
const getAllOrders = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, status, restaurantId } = req.query;
    const offset = (page - 1) * limit;

    const whereClause = {};
    if (status) whereClause.status = status;
    if (restaurantId) whereClause.restaurantId = restaurantId;

    const { count, rows: orders } = await Order.findAndCountAll({
      where: whereClause,
      include: [
        { model: require('../models').User, as: 'user', attributes: ['id', 'firstName', 'lastName', 'phone'] },
        { model: require('../models').Restaurant, as: 'restaurant', attributes: ['id', 'name', 'phone'] },
        { model: require('../models').User, as: 'deliveryPerson', attributes: ['id', 'firstName', 'lastName'], required: false },
        { model: require('../models').OrderItem, as: 'items' },
      ],
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset,
    });

    res.status(200).json({
      success: true,
      data: orders,
      pagination: {
        total: count,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(count / limit),
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PUT /api/admin/orders/:id/status
 * @desc    Mettre à jour le statut d'une commande
 * @access  Private/Admin
 */
const updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({
        success: false,
        message: 'Le statut est requis',
      });
    }

    // Récupérer l'instance io pour les notifications temps réel
    const io = req.app.get('io');

    const order = await OrderService.updateOrderStatus(
      req.params.id,
      status,
      req.userId,
      req.user.role,
      io
    );

    res.status(200).json({
      success: true,
      message: 'Statut de la commande mis à jour',
      data: {
        order,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PUT /api/admin/orders/:id/assign-delivery
 * @desc    Assigner un livreur à une commande
 * @access  Private/Admin
 */
const assignDeliveryPerson = async (req, res, next) => {
  try {
    const { deliveryPersonId } = req.body;

    if (!deliveryPersonId) {
      return res.status(400).json({
        success: false,
        message: 'L\'ID du livreur est requis',
      });
    }

    const order = await OrderService.assignDeliveryPerson(
      req.params.id,
      deliveryPersonId
    );

    res.status(200).json({
      success: true,
      message: 'Livreur assigné avec succès',
      data: {
        order,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/admin/orders/dashboard
 * @desc    Obtenir les statistiques du dashboard admin
 * @access  Private/Admin
 */
const getDashboard = async (req, res, next) => {
  try {
    const { Op } = require('sequelize');
    const { User, Restaurant } = require('../models');
    
    // Dates de référence
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    const weekAgo = new Date(today);
    weekAgo.setDate(weekAgo.getDate() - 7);
    
    const monthAgo = new Date(today);
    monthAgo.setMonth(monthAgo.getMonth() - 1);

    // ========== STATISTIQUES AUJOURD'HUI ==========
    
    // Commandes aujourd'hui
    const todayOrders = await Order.count({
      where: { createdAt: { [Op.gte]: today } },
    });
    
    // Commandes hier (pour comparaison)
    const yesterdayOrders = await Order.count({
      where: { 
        createdAt: { 
          [Op.gte]: yesterday,
          [Op.lt]: today,
        } 
      },
    });

    // Revenus aujourd'hui
    const todayRevenue = await Order.sum('total', {
      where: {
        createdAt: { [Op.gte]: today },
        status: { [Op.notIn]: ['cancelled'] },
      },
    }) || 0;
    
    // Revenus hier
    const yesterdayRevenue = await Order.sum('total', {
      where: {
        createdAt: { 
          [Op.gte]: yesterday,
          [Op.lt]: today,
        },
        status: { [Op.notIn]: ['cancelled'] },
      },
    }) || 0;

    // Nouveaux clients aujourd'hui
    const newCustomers = await User.count({
      where: {
        role: 'customer',
        createdAt: { [Op.gte]: today },
      },
    });
    
    // Nouveaux clients hier
    const yesterdayNewCustomers = await User.count({
      where: {
        role: 'customer',
        createdAt: { 
          [Op.gte]: yesterday,
          [Op.lt]: today,
        },
      },
    });

    // ========== STATISTIQUES GLOBALES ==========
    
    // Total clients
    const totalCustomers = await User.count({
      where: { role: 'customer' },
    });
    
    // Total livreurs
    const totalDeliveryPersons = await User.count({
      where: { role: 'delivery_person' },
    });
    
    // Restaurants actifs
    const activeRestaurants = await Restaurant.count({
      where: { isActive: true },
    });
    
    // Total restaurants
    const totalRestaurants = await Restaurant.count();
    
    // Total commandes
    const totalOrders = await Order.count();
    
    // Revenu total
    const totalRevenue = await Order.sum('total', {
      where: { status: { [Op.notIn]: ['cancelled'] } },
    }) || 0;
    
    // Commandes en cours
    const pendingOrders = await Order.count({
      where: {
        status: {
          [Op.in]: ['pending', 'confirmed', 'preparing', 'ready', 'delivering'],
        },
      },
    });

    // ========== STATISTIQUES PAR STATUT ==========
    
    const ordersByStatus = await Order.findAll({
      attributes: [
        'status',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count'],
      ],
      group: ['status'],
      raw: true,
    });
    
    const statusStats = ordersByStatus.reduce((acc, item) => {
      acc[item.status] = parseInt(item.count);
      return acc;
    }, {});

    // ========== TOP RESTAURANTS ==========
    
    const topRestaurants = await Order.findAll({
      attributes: [
        'restaurantId',
        [sequelize.fn('COUNT', sequelize.col('Order.id')), 'orderCount'],
        [sequelize.fn('SUM', sequelize.col('total')), 'totalRevenue'],
      ],
      where: {
        createdAt: { [Op.gte]: weekAgo },
        status: { [Op.notIn]: ['cancelled'] },
      },
      include: [{
        model: Restaurant,
        as: 'restaurant',
        attributes: ['id', 'name', 'logo'],
      }],
      group: ['restaurantId', 'restaurant.id', 'restaurant.name', 'restaurant.logo'],
      order: [[sequelize.fn('COUNT', sequelize.col('Order.id')), 'DESC']],
      limit: 5,
      raw: false,
    });
    
    const formattedTopRestaurants = topRestaurants.map(item => ({
      restaurantId: item.restaurantId,
      name: item.restaurant?.name || 'N/A',
      logo: item.restaurant?.logo || null,
      orderCount: parseInt(item.get('orderCount')),
      revenue: parseFloat(item.get('totalRevenue')) || 0,
    }));

    // ========== COMMANDES RÉCENTES ==========
    
    const recentOrders = await Order.findAll({
      include: [
        { 
          model: User, 
          as: 'user', 
          attributes: ['id', 'firstName', 'lastName', 'email', 'phone'] 
        },
        { 
          model: Restaurant, 
          as: 'restaurant', 
          attributes: ['id', 'name', 'phone'] 
        },
      ],
      order: [['createdAt', 'DESC']],
      limit: 10,
    });

    const formattedOrders = recentOrders.map(order => ({
      id: order.id,
      orderNumber: order.orderNumber,
      total: order.total,
      status: order.status,
      paymentStatus: order.paymentStatus,
      paymentMethod: order.paymentMethod,
      createdAt: order.createdAt,
      user: order.user ? {
        name: `${order.user.firstName} ${order.user.lastName}`,
        email: order.user.email,
        phone: order.user.phone,
      } : null,
      restaurant: order.restaurant ? {
        name: order.restaurant.name,
        phone: order.restaurant.phone,
      } : null,
    }));

    // ========== GRAPHIQUES (7 derniers jours) ==========
    
    const last7Days = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);
      
      const nextDate = new Date(date);
      nextDate.setDate(nextDate.getDate() + 1);
      
      const dayOrders = await Order.count({
        where: {
          createdAt: {
            [Op.gte]: date,
            [Op.lt]: nextDate,
          },
        },
      });
      
      const dayRevenue = await Order.sum('total', {
        where: {
          createdAt: {
            [Op.gte]: date,
            [Op.lt]: nextDate,
          },
          status: { [Op.notIn]: ['cancelled'] },
        },
      }) || 0;
      
      last7Days.push({
        date: date.toISOString().split('T')[0],
        orders: dayOrders,
        revenue: dayRevenue,
      });
    }

    // ========== CALCUL DES VARIATIONS ==========
    
    const ordersChange = yesterdayOrders > 0 
      ? ((todayOrders - yesterdayOrders) / yesterdayOrders * 100).toFixed(1)
      : todayOrders > 0 ? 100 : 0;
      
    const revenueChange = yesterdayRevenue > 0
      ? ((todayRevenue - yesterdayRevenue) / yesterdayRevenue * 100).toFixed(1)
      : todayRevenue > 0 ? 100 : 0;
      
    const customersChange = yesterdayNewCustomers > 0
      ? ((newCustomers - yesterdayNewCustomers) / yesterdayNewCustomers * 100).toFixed(1)
      : newCustomers > 0 ? 100 : 0;

    res.status(200).json({
      success: true,
      data: {
        // Statistiques principales avec variations
        stats: {
          todayOrders,
          todayRevenue,
          newCustomers,
          activeRestaurants,
          ordersChange: parseFloat(ordersChange),
          revenueChange: parseFloat(revenueChange),
          customersChange: parseFloat(customersChange),
        },
        // Statistiques globales
        globalStats: {
          totalCustomers,
          totalDeliveryPersons,
          totalRestaurants,
          activeRestaurants,
          totalOrders,
          totalRevenue,
          pendingOrders,
        },
        // Statistiques par statut
        statusStats,
        // Top restaurants
        topRestaurants: formattedTopRestaurants,
        // Commandes récentes
        recentOrders: formattedOrders,
        // Données graphiques
        chartData: last7Days,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ==================== USERS ====================

/**
 * @route   GET /api/admin/users
 * @desc    Obtenir tous les utilisateurs
 * @access  Private/Admin
 */
const getAllUsers = async (req, res, next) => {
  try {
    const { role, search, page = 1, limit = 50 } = req.query;
    const offset = (page - 1) * limit;

    const { Op } = require('sequelize');
    const { User } = require('../models');

    const whereClause = {};

    // Filtre par rôle
    if (role) {
      whereClause.role = role;
    }

    // Recherche
    if (search) {
      whereClause[Op.or] = [
        { firstName: { [Op.like]: `%${search}%` } },
        { lastName: { [Op.like]: `%${search}%` } },
        { email: { [Op.like]: `%${search}%` } },
        { phone: { [Op.like]: `%${search}%` } },
      ];
    }

    const { count, rows: users } = await User.findAndCountAll({
      where: whereClause,
      attributes: [
        'id',
        'firstName',
        'lastName',
        'email',
        'phone',
        'role',
        'telegramId',
        'telegramUsername',
        'loyaltyPoints',
        'isActive',
        'isEmailVerified',
        'isPhoneVerified',
        'lastLoginAt',
        'profilePicture',
        'createdAt',
        'updatedAt',
      ],
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset,
    });

    res.status(200).json({
      success: true,
      data: users,
      pagination: {
        total: count,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(count / limit),
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/admin/users/:id
 * @desc    Obtenir un utilisateur par ID
 * @access  Private/Admin
 */
const getUserById = async (req, res, next) => {
  try {
    const { User, Order } = require('../models');

    const user = await User.findByPk(req.params.id, {
      attributes: [
        'id',
        'firstName',
        'lastName',
        'email',
        'phone',
        'role',
        'telegramId',
        'telegramUsername',
        'loyaltyPoints',
        'isActive',
        'isEmailVerified',
        'isPhoneVerified',
        'lastLoginAt',
        'profilePicture',
        'createdAt',
        'updatedAt',
      ],
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Utilisateur non trouvé',
      });
    }

    // Statistiques de l'utilisateur
    const orderCount = await Order.count({
      where: { userId: user.id },
    });

    const totalSpent = await Order.sum('total', {
      where: {
        userId: user.id,
        status: { [require('sequelize').Op.notIn]: ['cancelled'] },
      },
    }) || 0;

    res.status(200).json({
      success: true,
      data: {
        ...user.toJSON(),
        stats: {
          orderCount,
          totalSpent,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PUT /api/admin/users/:id
 * @desc    Mettre à jour un utilisateur
 * @access  Private/Admin
 */
const updateUser = async (req, res, next) => {
  try {
    const { User } = require('../models');
    const {
      firstName,
      lastName,
      email,
      phone,
      role,
      loyaltyPoints,
      isActive,
      isEmailVerified,
      isPhoneVerified,
    } = req.body;

    const user = await User.findByPk(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Utilisateur non trouvé',
      });
    }

    // Ne pas permettre de modifier son propre statut actif
    if (user.id === req.userId && isActive === false) {
      return res.status(400).json({
        success: false,
        message: 'Vous ne pouvez pas vous désactiver vous-même',
      });
    }

    // Mise à jour
    const updates = {};
    if (firstName !== undefined) updates.firstName = firstName;
    if (lastName !== undefined) updates.lastName = lastName;
    if (email !== undefined) updates.email = email;
    if (phone !== undefined) updates.phone = phone;
    if (role !== undefined) updates.role = role;
    if (loyaltyPoints !== undefined) updates.loyaltyPoints = loyaltyPoints;
    if (isActive !== undefined) updates.isActive = isActive;
    if (isEmailVerified !== undefined) updates.isEmailVerified = isEmailVerified;
    if (isPhoneVerified !== undefined) updates.isPhoneVerified = isPhoneVerified;

    await user.update(updates);

    res.status(200).json({
      success: true,
      message: 'Utilisateur mis à jour avec succès',
      data: {
        user: {
          id: user.id,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          phone: user.phone,
          role: user.role,
          loyaltyPoints: user.loyaltyPoints,
          isActive: user.isActive,
          isEmailVerified: user.isEmailVerified,
          isPhoneVerified: user.isPhoneVerified,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   DELETE /api/admin/users/:id
 * @desc    Supprimer un utilisateur
 * @access  Private/Admin
 */
const deleteUser = async (req, res, next) => {
  try {
    const { User } = require('../models');

    const user = await User.findByPk(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Utilisateur non trouvé',
      });
    }

    // Ne pas permettre de supprimer son propre compte
    if (user.id === req.userId) {
      return res.status(400).json({
        success: false,
        message: 'Vous ne pouvez pas supprimer votre propre compte',
      });
    }

    // Ne pas supprimer, juste désactiver
    await user.update({ isActive: false });

    res.status(200).json({
      success: true,
      message: 'Utilisateur désactivé avec succès',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PUT /api/admin/users/:id/toggle-active
 * @desc    Activer/Désactiver un utilisateur
 * @access  Private/Admin
 */
const toggleUserActive = async (req, res, next) => {
  try {
    const { User } = require('../models');

    const user = await User.findByPk(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Utilisateur non trouvé',
      });
    }

    // Ne pas permettre de se désactiver soi-même
    if (user.id === req.userId) {
      return res.status(400).json({
        success: false,
        message: 'Vous ne pouvez pas modifier votre propre statut',
      });
    }

    await user.update({ isActive: !user.isActive });

    res.status(200).json({
      success: true,
      message: `Utilisateur ${user.isActive ? 'activé' : 'désactivé'} avec succès`,
      data: {
        user: {
          id: user.id,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          isActive: user.isActive,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PUT /api/admin/users/:id/loyalty-points
 * @desc    Ajuster les points de fidélité
 * @access  Private/Admin
 */
const adjustLoyaltyPoints = async (req, res, next) => {
  try {
    const { User } = require('../models');
    const { points, reason } = req.body;

    if (points === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Le nombre de points est requis',
      });
    }

    const user = await User.findByPk(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Utilisateur non trouvé',
      });
    }

    const newPoints = Math.max(0, (user.loyaltyPoints || 0) + points);
    await user.update({ loyaltyPoints: newPoints });

    res.status(200).json({
      success: true,
      message: 'Points de fidélité mis à jour',
      data: {
        user: {
          id: user.id,
          firstName: user.firstName,
          lastName: user.lastName,
          loyaltyPoints: user.loyaltyPoints,
        },
        adjustment: points,
        reason: reason || 'Ajustement manuel',
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  // Restaurants
  createRestaurant,
  updateRestaurant,
  deleteRestaurant,
  // Menu Items
  createMenuItem,
  updateMenuItem,
  deleteMenuItem,
  // Orders
  getAllOrders,
  updateOrderStatus,
  assignDeliveryPerson,
  getDashboard,
  // Users
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  toggleUserActive,
  adjustLoyaltyPoints,
};



