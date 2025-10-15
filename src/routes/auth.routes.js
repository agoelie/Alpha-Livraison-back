const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { authenticate } = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const {
  registerSchema,
  loginSchema,
  loginTelegramSchema,
  updateProfileSchema,
  changePasswordSchema,
  refreshTokenSchema,
} = require('../utils/validators');

// Routes publiques
router.post('/register', validate(registerSchema), authController.register);
router.post('/login', validate(loginSchema), authController.login);
router.post('/login/telegram', validate(loginTelegramSchema), authController.loginTelegram);
router.post('/refresh', validate(refreshTokenSchema), authController.refreshTokens);

// Routes protégées (authentification requise)
router.post('/logout', authenticate, authController.logout);
router.get('/me', authenticate, authController.getMe);
router.put('/profile', authenticate, validate(updateProfileSchema), authController.updateProfile);
router.post('/change-password', authenticate, validate(changePasswordSchema), authController.changePassword);

module.exports = router;
