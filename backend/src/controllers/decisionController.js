const decisionService = require('../services/decisionService');
const logger = require('../utils/logger');
const { AppError } = require('../middleware/errorHandler');

const analyzeDecision = async (req, res, next) => {
  try {
    const startTime = Date.now();
    const { decision, persona, context, metadata } = req.body;
    
    logger.info('Decision analysis requested', {
      persona,
      decisionLength: decision.length,
      context: context || {},
      requestId: req.headers['x-request-id']
    });
    
    // Call the decision analysis service
    const analysis = await decisionService.analyzeDecision({
      decision,
      persona,
      context,
      metadata: {
        ...metadata,
        requestId: req.headers['x-request-id'],
        userAgent: req.get('User-Agent'),
        ip: req.ip
      }
    });
    
    const processingTime = Date.now() - startTime;
    
    logger.info('Decision analysis completed', {
      processingTimeMs: processingTime,
      interrupt: analysis.interrupt,
      confidence: analysis.confidence,
      requestId: req.headers['x-request-id']
    });
    
    res.status(200).json({
      status: 'success',
      data: {
        interrupt: analysis.interrupt,
        message: analysis.message,
        confidence: analysis.confidence,
        persona: analysis.persona,
        reasoning: analysis.reasoning,
        riskFactors: analysis.riskFactors
      },
      meta: {
        processingTimeMs: processingTime,
        timestamp: new Date().toISOString(),
        requestId: req.headers['x-request-id']
      }
    });
    
  } catch (error) {
    logger.error('Decision analysis failed', {
      error: error.message,
      stack: error.stack,
      requestId: req.headers['x-request-id']
    });
    
    if (error.code === 'TIMEOUT') {
      return next(new AppError('Analysis timeout - decision processing took too long', 408));
    }
    
    if (error.code === 'AI_SERVICE_ERROR') {
      return next(new AppError('AI service temporarily unavailable', 503));
    }
    
    next(error);
  }
};

module.exports = {
  analyzeDecision
};