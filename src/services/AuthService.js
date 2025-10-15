const { User } = require('../models');
const TokenService = require('./TokenService');
const logger = require('../utils/logger');

class AuthService {
  /**
   * Inscription d'un nouvel utilisateur
   */
  static async register(userData) {
    try {
      // Vérifier si l'email existe déjà
      const existingUser = await User.findOne({
        where: { email: userData.email },
      });

      if (existingUser) {
        throw new Error('Un compte avec cet email existe déjà');
      }

      // Vérifier si le téléphone existe déjà
      const existingPhone = await User.findOne({
        where: { phone: userData.phone },
      });

      if (existingPhone) {
        throw new Error('Un compte avec ce numéro de téléphone existe déjà');
      }

      // Créer l'utilisateur (le password sera hashé automatiquement par le hook)
      const user = await User.create({
        firstName: userData.firstName,
        lastName: userData.lastName,
        email: userData.email,
        phone: userData.phone,
        password: userData.password,
        role: userData.role || 'customer',
      });

      logger.info(`New user registered: ${user.email}`);

      // Générer les tokens
      const tokens = TokenService.generateTokens(user);

      return {
        user: user.toJSON(),
        tokens,
      };
    } catch (error) {
      logger.error('Registration error:', error);
      throw error;
    }
  }

  /**
   * Connexion d'un utilisateur
   */
  static async login(email, password) {
    try {
      // Trouver l'utilisateur par email
      const user = await User.findOne({ where: { email } });

      if (!user) {
        throw new Error('Email ou mot de passe incorrect');
      }

      // Vérifier si le compte est actif
      if (!user.isActive) {
        throw new Error('Ce compte a été désactivé');
      }

      // Vérifier le mot de passe
      const isPasswordValid = await user.comparePassword(password);

      if (!isPasswordValid) {
        throw new Error('Email ou mot de passe incorrect');
      }

      // Mettre à jour la date de dernière connexion
      await user.update({ lastLoginAt: new Date() });

      logger.info(`User logged in: ${user.email}`);

      // Générer les tokens
      const tokens = TokenService.generateTokens(user);

      return {
        user: user.toJSON(),
        tokens,
      };
    } catch (error) {
      logger.error('Login error:', error);
      throw error;
    }
  }

  /**
   * Connexion via Telegram
   */
  static async loginWithTelegram(telegramId, telegramUsername = null) {
    try {
      // Trouver l'utilisateur par telegramId
      let user = await User.findOne({ where: { telegramId } });

      // Si l'utilisateur n'existe pas, créer un compte
      if (!user) {
        user = await User.create({
          firstName: telegramUsername || 'User',
          lastName: telegramId.substring(0, 6),
          email: `telegram_${telegramId}@alphalivraison.com`,
          phone: `+229${Math.random().toString().substring(2, 10)}`,
          password: Math.random().toString(36).substring(2, 15),
          telegramId,
          telegramUsername,
          role: 'customer',
          isEmailVerified: false,
          isPhoneVerified: false,
        });

        logger.info(`New Telegram user created: ${telegramId}`);
      } else {
        // Mettre à jour le username Telegram si changé
        if (telegramUsername && user.telegramUsername !== telegramUsername) {
          await user.update({ telegramUsername });
        }

        await user.update({ lastLoginAt: new Date() });
        logger.info(`Telegram user logged in: ${telegramId}`);
      }

      // Générer les tokens
      const tokens = TokenService.generateTokens(user);

      return {
        user: user.toJSON(),
        tokens,
        isNewUser: !user.isEmailVerified,
      };
    } catch (error) {
      logger.error('Telegram login error:', error);
      throw error;
    }
  }

  /**
   * Rafraîchir les tokens
   */
  static async refreshTokens(refreshToken) {
    try {
      // Vérifier le refresh token
      const decoded = TokenService.verifyRefreshToken(refreshToken);

      // Trouver l'utilisateur
      const user = await User.findByPk(decoded.id);

      if (!user) {
        throw new Error('Utilisateur non trouvé');
      }

      if (!user.isActive) {
        throw new Error('Ce compte a été désactivé');
      }

      // Générer de nouveaux tokens
      const tokens = TokenService.generateTokens(user);

      return {
        user: user.toJSON(),
        tokens,
      };
    } catch (error) {
      logger.error('Refresh token error:', error);
      throw error;
    }
  }

  /**
   * Changer le mot de passe
   */
  static async changePassword(userId, currentPassword, newPassword) {
    try {
      const user = await User.findByPk(userId);

      if (!user) {
        throw new Error('Utilisateur non trouvé');
      }

      // Vérifier le mot de passe actuel
      const isPasswordValid = await user.comparePassword(currentPassword);

      if (!isPasswordValid) {
        throw new Error('Mot de passe actuel incorrect');
      }

      // Mettre à jour le mot de passe (sera hashé automatiquement)
      await user.update({ password: newPassword });

      logger.info(`Password changed for user: ${user.email}`);

      return { message: 'Mot de passe changé avec succès' };
    } catch (error) {
      logger.error('Change password error:', error);
      throw error;
    }
  }

  /**
   * Obtenir le profil utilisateur
   */
  static async getUserProfile(userId) {
    try {
      const user = await User.findByPk(userId, {
        attributes: { exclude: ['password'] },
      });

      if (!user) {
        throw new Error('Utilisateur non trouvé');
      }

      return user;
    } catch (error) {
      logger.error('Get profile error:', error);
      throw error;
    }
  }

  /**
   * Mettre à jour le profil utilisateur
   */
  static async updateUserProfile(userId, updateData) {
    try {
      const user = await User.findByPk(userId);

      if (!user) {
        throw new Error('Utilisateur non trouvé');
      }

      // Vérifier si le nouveau email existe déjà
      if (updateData.email && updateData.email !== user.email) {
        const existingEmail = await User.findOne({
          where: { email: updateData.email },
        });
        if (existingEmail) {
          throw new Error('Cet email est déjà utilisé');
        }
      }

      // Vérifier si le nouveau téléphone existe déjà
      if (updateData.phone && updateData.phone !== user.phone) {
        const existingPhone = await User.findOne({
          where: { phone: updateData.phone },
        });
        if (existingPhone) {
          throw new Error('Ce numéro de téléphone est déjà utilisé');
        }
      }

      // Mettre à jour l'utilisateur
      await user.update(updateData);

      logger.info(`Profile updated for user: ${user.email}`);

      return user.toJSON();
    } catch (error) {
      logger.error('Update profile error:', error);
      throw error;
    }
  }
}

module.exports = AuthService;



