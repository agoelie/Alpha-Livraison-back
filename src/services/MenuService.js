const { MenuItem, Restaurant } = require('../models');
const { Op } = require('sequelize');
const logger = require('../utils/logger');

class MenuService {
  /**
   * Obtenir tous les plats avec filtres
   */
  static async getAllMenuItems(filters = {}) {
    try {
      const {
        page = 1,
        limit = 20,
        category,
        restaurantId,
        minPrice,
        maxPrice,
        isPopular,
        search,
      } = filters;

      const offset = (page - 1) * limit;

      const whereClause = { isAvailable: true };

      if (category) whereClause.category = category;
      if (restaurantId) whereClause.restaurantId = restaurantId;
      if (isPopular !== undefined) whereClause.isPopular = isPopular;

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

      const { count, rows: menuItems } = await MenuItem.findAndCountAll({
        where: whereClause,
        limit: parseInt(limit),
        offset,
        include: [
          {
            model: Restaurant,
            as: 'restaurant',
            attributes: ['id', 'name', 'deliveryFee', 'deliveryTime', 'city'],
          },
        ],
        order: [['isPopular', 'DESC'], ['soldCount', 'DESC'], ['name', 'ASC']],
      });

      return {
        menuItems,
        pagination: {
          total: count,
          page: parseInt(page),
          limit: parseInt(limit),
          totalPages: Math.ceil(count / limit),
        },
      };
    } catch (error) {
      logger.error('Get all menu items error:', error);
      throw error;
    }
  }

  /**
   * Obtenir un plat par ID
   */
  static async getMenuItemById(menuItemId) {
    try {
      const menuItem = await MenuItem.findByPk(menuItemId, {
        include: [
          {
            model: Restaurant,
            as: 'restaurant',
          },
        ],
      });

      if (!menuItem) {
        throw new Error('Plat non trouvé');
      }

      if (!menuItem.isAvailable) {
        throw new Error('Ce plat n\'est plus disponible');
      }

      return menuItem;
    } catch (error) {
      logger.error('Get menu item by ID error:', error);
      throw error;
    }
  }

  /**
   * Rechercher des plats
   */
  static async searchMenuItems(searchTerm, filters = {}) {
    try {
      const { city, category } = filters;

      const whereClause = {
        isAvailable: true,
        [Op.or]: [
          { name: { [Op.like]: `%${searchTerm}%` } },
          { description: { [Op.like]: `%${searchTerm}%` } },
        ],
      };

      if (category) whereClause.category = category;

      const menuItems = await MenuItem.findAll({
        where: whereClause,
        include: [
          {
            model: Restaurant,
            as: 'restaurant',
            where: {
              isActive: true,
              ...(city && { city }),
            },
          },
        ],
        limit: 30,
        order: [['soldCount', 'DESC'], ['rating', 'DESC']],
      });

      return menuItems;
    } catch (error) {
      logger.error('Search menu items error:', error);
      throw error;
    }
  }

  /**
   * Créer un nouveau plat (Admin/Restaurant Manager)
   */
  static async createMenuItem(menuItemData) {
    try {
      // Vérifier que le restaurant existe
      const restaurant = await Restaurant.findByPk(menuItemData.restaurantId);

      if (!restaurant) {
        throw new Error('Restaurant non trouvé');
      }

      // Générer un slug
      const slug = `${menuItemData.name}-${Date.now()}`
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');

      const menuItem = await MenuItem.create({
        ...menuItemData,
        slug,
      });

      logger.info(`New menu item created: ${menuItem.name} (${restaurant.name})`);
      return menuItem;
    } catch (error) {
      logger.error('Create menu item error:', error);
      throw error;
    }
  }

  /**
   * Mettre à jour un plat (Admin/Restaurant Manager)
   */
  static async updateMenuItem(menuItemId, updateData) {
    try {
      const menuItem = await MenuItem.findByPk(menuItemId);

      if (!menuItem) {
        throw new Error('Plat non trouvé');
      }

      // Mettre à jour le slug si le nom change
      if (updateData.name && updateData.name !== menuItem.name) {
        updateData.slug = `${updateData.name}-${Date.now()}`
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-+|-+$/g, '');
      }

      await menuItem.update(updateData);

      logger.info(`Menu item updated: ${menuItem.name}`);
      return menuItem;
    } catch (error) {
      logger.error('Update menu item error:', error);
      throw error;
    }
  }

  /**
   * Supprimer un plat (Admin/Restaurant Manager)
   */
  static async deleteMenuItem(menuItemId) {
    try {
      const menuItem = await MenuItem.findByPk(menuItemId);

      if (!menuItem) {
        throw new Error('Plat non trouvé');
      }

      // Soft delete
      await menuItem.update({ isAvailable: false });

      logger.info(`Menu item deleted (soft): ${menuItem.name}`);
      return { message: 'Plat supprimé avec succès' };
    } catch (error) {
      logger.error('Delete menu item error:', error);
      throw error;
    }
  }

  /**
   * Obtenir les plats populaires
   */
  static async getPopularMenuItems(limit = 10, city = null) {
    try {
      const whereClause = { isAvailable: true, isPopular: true };

      const menuItems = await MenuItem.findAll({
        where: whereClause,
        include: [
          {
            model: Restaurant,
            as: 'restaurant',
            where: {
              isActive: true,
              ...(city && { city }),
            },
          },
        ],
        order: [['soldCount', 'DESC'], ['rating', 'DESC']],
        limit,
      });

      return menuItems;
    } catch (error) {
      logger.error('Get popular menu items error:', error);
      throw error;
    }
  }

  /**
   * Obtenir les catégories de plats disponibles
   */
  static async getCategories() {
    try {
      const categories = await MenuItem.findAll({
        attributes: ['category'],
        where: { isAvailable: true },
        group: ['category'],
      });

      return categories.map((item) => item.category);
    } catch (error) {
      logger.error('Get categories error:', error);
      throw error;
    }
  }
}

module.exports = MenuService;



