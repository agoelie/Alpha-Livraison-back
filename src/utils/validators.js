const Joi = require('joi');

// Schéma de validation pour l'inscription
const registerSchema = Joi.object({
  firstName: Joi.string().min(2).max(50).required().messages({
    'string.min': 'Le prénom doit contenir au moins 2 caractères',
    'string.max': 'Le prénom ne peut pas dépasser 50 caractères',
    'any.required': 'Le prénom est requis',
  }),
  lastName: Joi.string().min(2).max(50).required().messages({
    'string.min': 'Le nom doit contenir au moins 2 caractères',
    'string.max': 'Le nom ne peut pas dépasser 50 caractères',
    'any.required': 'Le nom est requis',
  }),
  email: Joi.string().email().required().messages({
    'string.email': 'Email invalide',
    'any.required': 'L\'email est requis',
  }),
  phone: Joi.string()
    .pattern(/^\+229[0-9]{8}$/)
    .required()
    .messages({
      'string.pattern.base': 'Le numéro doit être au format +229XXXXXXXX',
      'any.required': 'Le numéro de téléphone est requis',
    }),
  password: Joi.string().min(6).required().messages({
    'string.min': 'Le mot de passe doit contenir au moins 6 caractères',
    'any.required': 'Le mot de passe est requis',
  }),
  role: Joi.string().valid('customer', 'delivery_person', 'restaurant_manager').default('customer'),
});

// Schéma de validation pour la connexion
const loginSchema = Joi.object({
  email: Joi.string().email().required().messages({
    'string.email': 'Email invalide',
    'any.required': 'L\'email est requis',
  }),
  password: Joi.string().required().messages({
    'any.required': 'Le mot de passe est requis',
  }),
});

// Schéma pour la connexion via Telegram
const loginTelegramSchema = Joi.object({
  telegramId: Joi.string().required(),
  telegramUsername: Joi.string().optional(),
});

// Schéma de validation pour la mise à jour du profil
const updateProfileSchema = Joi.object({
  firstName: Joi.string().min(2).max(50).optional(),
  lastName: Joi.string().min(2).max(50).optional(),
  phone: Joi.string()
    .pattern(/^\+229[0-9]{8}$/)
    .optional(),
  profilePicture: Joi.string().uri().optional(),
});

// Schéma pour le changement de mot de passe
const changePasswordSchema = Joi.object({
  currentPassword: Joi.string().required().messages({
    'any.required': 'Le mot de passe actuel est requis',
  }),
  newPassword: Joi.string().min(6).required().messages({
    'string.min': 'Le nouveau mot de passe doit contenir au moins 6 caractères',
    'any.required': 'Le nouveau mot de passe est requis',
  }),
  confirmPassword: Joi.string().valid(Joi.ref('newPassword')).required().messages({
    'any.only': 'Les mots de passe ne correspondent pas',
    'any.required': 'La confirmation du mot de passe est requise',
  }),
});

// Schéma pour l'ajout d'adresse
const addressSchema = Joi.object({
  label: Joi.string().valid('Maison', 'Bureau', 'Autre').required(),
  street: Joi.string().required().messages({
    'any.required': 'La rue est requise',
  }),
  city: Joi.string().valid('Cotonou', 'Calavi', 'Porto-Novo').required().messages({
    'any.only': 'La ville doit être Cotonou, Calavi ou Porto-Novo',
    'any.required': 'La ville est requise',
  }),
  district: Joi.string().optional(),
  phone: Joi.string()
    .pattern(/^\+229[0-9]{8}$/)
    .required(),
  instructions: Joi.string().max(500).optional(),
  latitude: Joi.number().min(-90).max(90).optional(),
  longitude: Joi.number().min(-180).max(180).optional(),
  isDefault: Joi.boolean().default(false),
});

// Schéma pour le refresh token
const refreshTokenSchema = Joi.object({
  refreshToken: Joi.string().required().messages({
    'any.required': 'Le refresh token est requis',
  }),
});

// Schéma pour ajouter au panier
const addToCartSchema = Joi.object({
  menuItemId: Joi.string().uuid().required().messages({
    'string.guid': 'ID du plat invalide',
    'any.required': 'L\'ID du plat est requis',
  }),
  quantity: Joi.number().integer().min(1).max(50).default(1).messages({
    'number.min': 'La quantité doit être au moins 1',
    'number.max': 'La quantité ne peut pas dépasser 50',
  }),
  specialInstructions: Joi.string().max(500).optional().allow(''),
});

// Schéma pour créer une commande
const createOrderSchema = Joi.object({
  deliveryAddress: Joi.object({
    street: Joi.string().required(),
    city: Joi.string().valid('Cotonou', 'Calavi', 'Porto-Novo').required(),
    district: Joi.string().optional(),
    phone: Joi.string().pattern(/^\+229[0-9]{8}$/).required(),
    instructions: Joi.string().max(500).optional().allow(''),
    latitude: Joi.number().min(-90).max(90).optional(),
    longitude: Joi.number().min(-180).max(180).optional(),
  }).required(),
  paymentMethod: Joi.string()
    .valid('mtn_money', 'moov_money', 'card', 'paypal', 'cash')
    .required()
    .messages({
      'any.only': 'Méthode de paiement invalide',
      'any.required': 'La méthode de paiement est requise',
    }),
  notes: Joi.string().max(1000).optional().allow(''),
  scheduledDeliveryTime: Joi.date().greater('now').optional(),
  loyaltyPointsToUse: Joi.number().integer().min(0).default(0),
});

// Schéma pour noter une commande
const reviewOrderSchema = Joi.object({
  rating: Joi.number().integer().min(1).max(5).required().messages({
    'number.min': 'La note doit être entre 1 et 5',
    'number.max': 'La note doit être entre 1 et 5',
    'any.required': 'La note est requise',
  }),
  review: Joi.string().max(1000).optional().allow(''),
});

// Schéma pour annuler une commande
const cancelOrderSchema = Joi.object({
  reason: Joi.string().max(500).optional().allow(''),
});

// Schéma pour créer un restaurant (admin)
const createRestaurantSchema = Joi.object({
  name: Joi.string().min(2).max(100).required(),
  description: Joi.string().max(1000).optional().allow(''),
  cuisineType: Joi.string()
    .valid('beninese', 'international', 'fast-food', 'healthy', 'desserts', 'african', 'asian', 'european', 'american')
    .required(),
  logo: Joi.string().uri().optional().allow(''),
  coverImage: Joi.string().uri().optional().allow(''),
  deliveryFee: Joi.number().integer().min(0).default(500),
  deliveryTime: Joi.string().default('30-45 min'),
  minOrderAmount: Joi.number().integer().min(0).default(2000),
  address: Joi.string().required(),
  city: Joi.string().valid('Cotonou', 'Calavi', 'Porto-Novo').required(),
  latitude: Joi.number().min(-90).max(90).optional(),
  longitude: Joi.number().min(-180).max(180).optional(),
  phone: Joi.string().pattern(/^\+229[0-9]{8}$/).required(),
  email: Joi.string().email().optional().allow(''),
  tags: Joi.array().items(Joi.string()).default([]),
});

// Schéma pour créer un menu item (admin)
const createMenuItemSchema = Joi.object({
  restaurantId: Joi.string().uuid().required(),
  name: Joi.string().min(2).max(100).required(),
  description: Joi.string().max(1000).optional().allow(''),
  price: Joi.number().integer().min(0).required(),
  image: Joi.string().uri().optional().allow(''),
  category: Joi.string().required(),
  preparationTime: Joi.number().integer().min(1).default(15),
  calories: Joi.number().integer().min(0).optional(),
  ingredients: Joi.array().items(Joi.string()).default([]),
  allergens: Joi.array().items(Joi.string()).default([]),
  tags: Joi.array().items(Joi.string()).default([]),
  isPopular: Joi.boolean().default(false),
});

module.exports = {
  registerSchema,
  loginSchema,
  loginTelegramSchema,
  updateProfileSchema,
  changePasswordSchema,
  addressSchema,
  refreshTokenSchema,
  addToCartSchema,
  createOrderSchema,
  reviewOrderSchema,
  cancelOrderSchema,
  createRestaurantSchema,
  createMenuItemSchema,
};



