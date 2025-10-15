const jwt = require('jsonwebtoken');
const config = require('../config');
const logger = require('../utils/logger');

class TokenService {
  /**
   * Générer un access token JWT
   */
  static generateAccessToken(payload) {
    try {
      return jwt.sign(payload, config.jwt.secret, {
        expiresIn: config.jwt.expiresIn,
      });
    } catch (error) {
      logger.error('Error generating access token:', error);
      throw new Error('Token generation failed');
    }
  }

  /**
   * Générer un refresh token JWT
   */
  static generateRefreshToken(payload) {
    try {
      return jwt.sign(payload, config.jwt.refreshSecret, {
        expiresIn: config.jwt.refreshExpiresIn,
      });
    } catch (error) {
      logger.error('Error generating refresh token:', error);
      throw new Error('Refresh token generation failed');
    }
  }

  /**
   * Générer à la fois access et refresh tokens
   */
  static generateTokens(user) {
    const payload = {
      id: user.id,
      email: user.email,
      role: user.role,
      telegramId: user.telegramId,
    };

    const accessToken = this.generateAccessToken(payload);
    const refreshToken = this.generateRefreshToken({ id: user.id });

    return {
      accessToken,
      refreshToken,
    };
  }

  /**
   * Vérifier un access token
   */
  static verifyAccessToken(token) {
    try {
      return jwt.verify(token, config.jwt.secret);
    } catch (error) {
      if (error.name === 'TokenExpiredError') {
        throw new Error('Token expiré');
      } else if (error.name === 'JsonWebTokenError') {
        throw new Error('Token invalide');
      }
      throw error;
    }
  }

  /**
   * Vérifier un refresh token
   */
  static verifyRefreshToken(token) {
    try {
      return jwt.verify(token, config.jwt.refreshSecret);
    } catch (error) {
      if (error.name === 'TokenExpiredError') {
        throw new Error('Refresh token expiré');
      } else if (error.name === 'JsonWebTokenError') {
        throw new Error('Refresh token invalide');
      }
      throw error;
    }
  }

  /**
   * Décoder un token sans vérification (pour debugging)
   */
  static decodeToken(token) {
    return jwt.decode(token);
  }
}

module.exports = TokenService;



