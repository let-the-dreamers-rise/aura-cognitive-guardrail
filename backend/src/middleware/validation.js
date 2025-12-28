const Joi = require('joi');
const { AppError } = require('./errorHandler');

const validateRequest = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true
    });
    
    if (error) {
      const message = error.details.map(detail => detail.message).join(', ');
      return next(new AppError(`Validation Error: ${message}`, 400));
    }
    
    next();
  };
};

const analyzeDecisionSchema = Joi.object({
  decision: Joi.string()
    .required()
    .min(10)
    .max(2000)
    .trim()
    .messages({
      'string.empty': 'Decision text is required',
      'string.min': 'Decision must be at least 10 characters long',
      'string.max': 'Decision must not exceed 2000 characters',
      'any.required': 'Decision field is required'
    }),
    
  persona: Joi.string()
    .valid('skeptic', 'auditor', 'chaos')
    .default('skeptic')
    .messages({
      'any.only': 'Persona must be one of: skeptic, auditor, chaos'
    }),
    
  context: Joi.object({
    domain: Joi.string().max(100).optional(),
    urgency: Joi.string().valid('low', 'medium', 'high').optional(),
    stakeholders: Joi.array().items(Joi.string().max(50)).max(10).optional(),
    riskLevel: Joi.string().valid('low', 'medium', 'high', 'critical').optional()
  }).optional(),
  
  metadata: Joi.object({
    sessionId: Joi.string().uuid().optional(),
    timestamp: Joi.date().iso().optional(),
    userAgent: Joi.string().max(500).optional()
  }).optional()
});

module.exports = {
  validateRequest,
  analyzeDecisionSchema
};