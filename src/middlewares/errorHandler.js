const logger = require('../utils/logger');
const config = require('../config');

/**
 * Classe d'erreur personnalisée
 */
class AppError extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Middleware de gestion d'erreurs global
 */
const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  // Log de l'erreur
  logger.error('Error:', {
    message: err.message,
    stack: err.stack,
    url: req.originalUrl,
    method: req.method,
  });

  // Erreur Sequelize - Validation
  if (err.name === 'SequelizeValidationError') {
    const message = err.errors.map((e) => e.message).join(', ');
    error = new AppError(message, 400);
  }

  // Erreur Sequelize - Contrainte unique
  if (err.name === 'SequelizeUniqueConstraintError') {
    const message = 'Cette valeur existe déjà dans la base de données';
    error = new AppError(message, 400);
  }

  // Erreur Sequelize - Foreign key
  if (err.name === 'SequelizeForeignKeyConstraintError') {
    const message = 'Référence invalide dans la base de données';
    error = new AppError(message, 400);
  }

  // Erreur JWT
  if (err.name === 'JsonWebTokenError') {
    const message = 'Token invalide';
    error = new AppError(message, 401);
  }

  if (err.name === 'TokenExpiredError') {
    const message = 'Token expiré';
    error = new AppError(message, 401);
  }

  // Erreur Multer (upload de fichiers)
  if (err.name === 'MulterError') {
    if (err.code === 'LIMIT_FILE_SIZE') {
      const message = 'Fichier trop volumineux (max 5MB)';
      error = new AppError(message, 400);
    } else {
      const message = 'Erreur lors de l\'upload du fichier';
      error = new AppError(message, 400);
    }
  }

  // Réponse par défaut
  const statusCode = error.statusCode || 500;
  const message = error.message || 'Erreur serveur interne';

  res.status(statusCode).json({
    success: false,
    message,
    ...(config.app.env === 'development' && {
      stack: err.stack,
      error: err,
    }),
  });
};

/**
 * Middleware pour gérer les routes non trouvées
 */
const notFound = (req, res, next) => {
  const error = new AppError(
    `Route non trouvée - ${req.originalUrl}`,
    404
  );
  next(error);
};

module.exports = {
  AppError,
  errorHandler,
  notFound,
};



