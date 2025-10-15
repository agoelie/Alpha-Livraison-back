const { Restaurant, MenuItem } = require('../models');
const { Op } = require('sequelize');
const logger = require('../utils/logger');

class RestaurantService {
  /**
   * Obtenir tous les restaurants avec filtres et pagination
   */
  static async getAllRestaurants(filters = {}) {
    try {
      const {
        page = 1,
        limit = 10,
        cuisineType,
        city,
        isOpen,
        minRating,
        maxDeliveryFee,
        search,
        sortBy = 'createdAt',
        sortOrder = 'DESC',
      } = filters;

      const offset = (page - 1) * limit;

      // Construire les conditions de recherche
      const whereClause = { isActive: true };

      if (cuisineType) {
        whereClause.cuisineType = cuisineType;
      }

      if (city) {
        whereClause.city = city;
      }

      if (isOpen !== undefined) {
        whereClause.isOpen = isOpen;
      }

      if (minRating) {
        whereClause.rating = { [Op.gte]: parseFloat(minRating) };
      }

      if (maxDeliveryFee) {
        whereClause.deliveryFee = { [Op.lte]: parseInt(maxDeliveryFee) };
      }

      // Recherche textuelle
      if (search) {
        whereClause[Op.or] = [
          { name: { [Op.like]: `%${search}%` } },
          { description: { [Op.like]: `%${search}%` } },
        ];
      }

      // Récupérer les restaurants
      const { count, rows: restaurants } = await Restaurant.findAndCountAll({
        where: whereClause,
        limit: parseInt(limit),
        offset,
        order: [[sortBy, sortOrder]],
        include: [
          {
            model: MenuItem,
            as: 'menuItems',
            where: { isAvailable: true },
            required: false,
            limit: 5, // Limiter à 5 plats populaires
            order: [['isPopular', 'DESC'], ['soldCount', 'DESC']],
          },
        ],
      });

      return {
        restaurants,
        pagination: {
          total: count,
          page: parseInt(page),
          limit: parseInt(limit),
          totalPages: Math.ceil(count / limit),
        },
      };
    } catch (error) {
      logger.error('Get all restaurants error:', error);
      throw error;
    }
  }

  /**
   * Obtenir un restaurant par ID
   */
  static async getRestaurantById(restaurantId) {
    try {
      const restaurant = await Restaurant.findByPk(restaurantId, {
        include: [
          {
            model: MenuItem,
            as: 'menuItems',
            where: { isAvailable: true },
            required: false,
          },
        ],
      });

      if (!restaurant) {
        throw new Error('Restaurant non trouvé');
      }

      if (!restaurant.isActive) {
        throw new Error('Ce restaurant n\'est plus actif');
      }

      return restaurant;
    } catch (error) {
      logger.error('Get restaurant by ID error:', error);
      throw error;
    }
  }

  /**
   * Obtenir le menu d'un restaurant
   */
  static async getRestaurantMenu(restaurantId, filters = {}) {
    try {
      const { category, minPrice, maxPrice, search } = filters;

      const whereClause = {
        restaurantId,
        isAvailable: true,
      };

      if (category) {
        whereClause.category = category;
      }

      if (minPrice || maxPrice) {
        whereClause.price = {};
        if (minPrice) whereClause.price[Op.gte] = parseInt(minPrice);
        if (maxPrice) whereClause.price[Op.lte] = parseInt(maxPrice);
      }

      if (search) {
        whereClause[Op.or] = [
          { name: { [Op.like]: `%${search}%` } },
          { description: { [Op.like]: `%${search}%` } },
        ];
      }

      const menuItems = await MenuItem.findAll({
        where: whereClause,
        include: [
          {
            model: Restaurant,
            as: 'restaurant',
            attributes: ['id', 'name', 'deliveryFee', 'deliveryTime'],
          },
        ],
        order: [
          ['category', 'ASC'],
          ['isPopular', 'DESC'],
          ['name', 'ASC'],
        ],
      });

      // Grouper par catégorie
      const groupedMenu = menuItems.reduce((acc, item) => {
        const category = item.category;
        if (!acc[category]) {
          acc[category] = [];
        }
        acc[category].push(item);
        return acc;
      }, {});

      return {
        restaurantId,
        menuItems,
        groupedMenu,
      };
    } catch (error) {
      logger.error('Get restaurant menu error:', error);
      throw error;
    }
  }

  /**
   * Rechercher des restaurants
   */
  static async searchRestaurants(searchTerm, filters = {}) {
    try {
      const { city, cuisineType } = filters;

      const whereClause = {
        isActive: true,
        [Op.or]: [
          { name: { [Op.like]: `%${searchTerm}%` } },
          { description: { [Op.like]: `%${searchTerm}%` } },
          { cuisineType: { [Op.like]: `%${searchTerm}%` } },
        ],
      };

      if (city) whereClause.city = city;
      if (cuisineType) whereClause.cuisineType = cuisineType;

      const restaurants = await Restaurant.findAll({
        where: whereClause,
        limit: 20,
        order: [['rating', 'DESC']],
      });

      return restaurants;
    } catch (error) {
      logger.error('Search restaurants error:', error);
      throw error;
    }
  }

  /**
   * Créer un nouveau restaurant (Admin)
   */
  static async createRestaurant(restaurantData) {
    try {
      // Générer un slug à partir du nom
      const slug = restaurantData.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');

      const restaurant = await Restaurant.create({
        ...restaurantData,
        slug,
      });

      logger.info(`New restaurant created: ${restaurant.name}`);
      return restaurant;
    } catch (error) {
      logger.error('Create restaurant error:', error);
      throw error;
    }
  }

  /**
   * Mettre à jour un restaurant (Admin)
   */
  static async updateRestaurant(restaurantId, updateData) {
    try {
      const restaurant = await Restaurant.findByPk(restaurantId);

      if (!restaurant) {
        throw new Error('Restaurant non trouvé');
      }

      // Mettre à jour le slug si le nom change
      if (updateData.name && updateData.name !== restaurant.name) {
        updateData.slug = updateData.name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-+|-+$/g, '');
      }

      await restaurant.update(updateData);

      logger.info(`Restaurant updated: ${restaurant.name}`);
      return restaurant;
    } catch (error) {
      logger.error('Update restaurant error:', error);
      throw error;
    }
  }

  /**
   * Supprimer un restaurant (Admin)
   */
  static async deleteRestaurant(restaurantId) {
    try {
      const restaurant = await Restaurant.findByPk(restaurantId);

      if (!restaurant) {
        throw new Error('Restaurant non trouvé');
      }

      // Soft delete
      await restaurant.update({ isActive: false });

      logger.info(`Restaurant deleted (soft): ${restaurant.name}`);
      return { message: 'Restaurant supprimé avec succès' };
    } catch (error) {
      logger.error('Delete restaurant error:', error);
      throw error;
    }
  }

  /**
   * Obtenir les catégories de cuisine disponibles
   */
  static async getCuisineTypes() {
    try {
      const cuisineTypes = await Restaurant.findAll({
        attributes: ['cuisineType'],
        where: { isActive: true },
        group: ['cuisineType'],
      });

      return cuisineTypes.map((r) => r.cuisineType);
    } catch (error) {
      logger.error('Get cuisine types error:', error);
      throw error;
    }
  }

  /**
   * Obtenir les restaurants populaires
   */
  static async getPopularRestaurants(limit = 10) {
    try {
      const restaurants = await Restaurant.findAll({
        where: { isActive: true, isOpen: true },
        order: [['rating', 'DESC'], ['totalReviews', 'DESC']],
        limit,
      });

      return restaurants;
    } catch (error) {
      logger.error('Get popular restaurants error:', error);
      throw error;
    }
  }
}

module.exports = RestaurantService;



