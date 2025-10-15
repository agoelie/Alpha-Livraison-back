const AuthService = require('../services/AuthService');
const logger = require('../utils/logger');

/**
 * @route   POST /api/auth/register
 * @desc    Inscription d'un nouvel utilisateur
 * @access  Public
 */
const register = async (req, res, next) => {
  try {
    const result = await AuthService.register(req.body);

    res.status(201).json({
      success: true,
      message: 'Inscription réussie',
      data: {
        user: result.user,
        accessToken: result.tokens.accessToken,
        refreshToken: result.tokens.refreshToken,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/auth/login
 * @desc    Connexion d'un utilisateur
 * @access  Public
 */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const result = await AuthService.login(email, password);

    res.status(200).json({
      success: true,
      message: 'Connexion réussie',
      data: {
        user: result.user,
        accessToken: result.tokens.accessToken,
        refreshToken: result.tokens.refreshToken,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/auth/login/telegram
 * @desc    Connexion via Telegram
 * @access  Public
 */
const loginTelegram = async (req, res, next) => {
  try {
    const { telegramId, telegramUsername } = req.body;
    const result = await AuthService.loginWithTelegram(
      telegramId,
      telegramUsername
    );

    res.status(200).json({
      success: true,
      message: result.isNewUser
        ? 'Compte créé avec succès'
        : 'Connexion réussie',
      data: {
        user: result.user,
        accessToken: result.tokens.accessToken,
        refreshToken: result.tokens.refreshToken,
        isNewUser: result.isNewUser,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/auth/refresh
 * @desc    Rafraîchir les tokens
 * @access  Public
 */
const refreshTokens = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    const result = await AuthService.refreshTokens(refreshToken);

    res.status(200).json({
      success: true,
      message: 'Tokens rafraîchis avec succès',
      data: {
        user: result.user,
        accessToken: result.tokens.accessToken,
        refreshToken: result.tokens.refreshToken,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/auth/logout
 * @desc    Déconnexion (côté client, supprimer les tokens)
 * @access  Private
 */
const logout = async (req, res, next) => {
  try {
    // Dans une vraie implémentation, on pourrait blacklister le token
    // Pour l'instant, c'est géré côté client

    logger.info(`User logged out: ${req.user.email}`);

    res.status(200).json({
      success: true,
      message: 'Déconnexion réussie',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/auth/me
 * @desc    Obtenir le profil de l'utilisateur connecté
 * @access  Private
 */
const getMe = async (req, res, next) => {
  try {
    const user = await AuthService.getUserProfile(req.userId);

    res.status(200).json({
      success: true,
      data: {
        user,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PUT /api/auth/profile
 * @desc    Mettre à jour le profil utilisateur
 * @access  Private
 */
const updateProfile = async (req, res, next) => {
  try {
    const user = await AuthService.updateUserProfile(req.userId, req.body);

    res.status(200).json({
      success: true,
      message: 'Profil mis à jour avec succès',
      data: {
        user,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/auth/change-password
 * @desc    Changer le mot de passe
 * @access  Private
 */
const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const result = await AuthService.changePassword(
      req.userId,
      currentPassword,
      newPassword
    );

    res.status(200).json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  loginTelegram,
  refreshTokens,
  logout,
  getMe,
  updateProfile,
  changePassword,
};

