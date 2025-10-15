require('dotenv').config();

module.exports = {
  // Application
  app: {
    env: process.env.NODE_ENV || 'development',
    port: parseInt(process.env.PORT, 10) || 5000,
    apiUrl: process.env.API_URL || 'http://localhost:5000',
    frontendUrl: process.env.FRONTEND_URL || 'http://localhost:3000',
  },

  // Database
  database: {
    dialect: process.env.DB_DIALECT || 'sqlite',
    storage: process.env.DB_STORAGE || './database.sqlite',
    logging: process.env.NODE_ENV === 'development' ? console.log : false,
  },

  // JWT
  jwt: {
    secret: process.env.JWT_SECRET || 'your_super_secret_key',
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    refreshSecret: process.env.JWT_REFRESH_SECRET || 'your_refresh_secret',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '30d',
  },

  // Redis
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT, 10) || 6379,
    password: process.env.REDIS_PASSWORD || '',
  },

  // Telegram
  telegram: {
    token: process.env.TELEGRAM_BOT_TOKEN,
    webhookDomain: process.env.TELEGRAM_WEBHOOK_DOMAIN,
  },

  // Payment
  payment: {
    fedapay: {
      apiKey: process.env.FEDAPAY_API_KEY,
      secretKey: process.env.FEDAPAY_SECRET_KEY,
      webhookSecret: process.env.FEDAPAY_WEBHOOK_SECRET,
      mode: process.env.FEDAPAY_MODE || 'sandbox',
    },
    mtn: {
      apiKey: process.env.MTN_API_KEY,
      apiSecret: process.env.MTN_API_SECRET,
    },
    moov: {
      apiKey: process.env.MOOV_API_KEY,
      apiSecret: process.env.MOOV_API_SECRET,
    },
  },

  // Notifications
  twilio: {
    accountSid: process.env.TWILIO_ACCOUNT_SID,
    authToken: process.env.TWILIO_AUTH_TOKEN,
    phoneNumber: process.env.TWILIO_PHONE_NUMBER,
  },

  email: {
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.EMAIL_PORT, 10) || 587,
    user: process.env.EMAIL_USER,
    password: process.env.EMAIL_PASSWORD,
    from: process.env.EMAIL_FROM || 'noreply@alphalivraison.com',
  },

  // Cloudinary
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME,
    apiKey: process.env.CLOUDINARY_API_KEY,
    apiSecret: process.env.CLOUDINARY_API_SECRET,
  },

  // Google Maps
  googleMaps: {
    apiKey: process.env.GOOGLE_MAPS_API_KEY,
  },

  // Security
  security: {
    bcryptSaltRounds: parseInt(process.env.BCRYPT_SALT_ROUNDS, 10) || 10,
    rateLimitWindowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS, 10) || 900000, // 15 min
    rateLimitMaxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS, 10) || 100,
  },

  // Delivery
  delivery: {
    defaultFee: parseInt(process.env.DEFAULT_DELIVERY_FEE, 10) || 500,
    freeDeliveryThreshold: parseInt(process.env.FREE_DELIVERY_THRESHOLD, 10) || 10000,
    minOrderAmount: parseInt(process.env.MIN_ORDER_AMOUNT, 10) || 2000,
    maxDistanceKm: parseInt(process.env.MAX_DELIVERY_DISTANCE_KM, 10) || 15,
  },

  // Loyalty
  loyalty: {
    pointsPer1000FCFA: parseInt(process.env.POINTS_PER_1000_FCFA, 10) || 10,
    pointValueFCFA: parseInt(process.env.POINT_VALUE_FCFA, 10) || 1,
  },

  // Logging
  logging: {
    level: process.env.LOG_LEVEL || 'info',
  },
};

