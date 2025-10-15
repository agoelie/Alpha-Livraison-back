/**
 * Middleware de validation avec Joi
 */
const validate = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body, {
      abortEarly: false, // Retourner toutes les erreurs, pas seulement la première
      stripUnknown: true, // Enlever les champs non définis dans le schéma
    });

    if (error) {
      const errors = error.details.map((detail) => ({
        field: detail.path.join('.'),
        message: detail.message,
      }));

      return res.status(400).json({
        success: false,
        message: 'Erreur de validation',
        errors,
      });
    }

    // Remplacer req.body par les valeurs validées
    req.body = value;
    next();
  };
};

module.exports = validate;



