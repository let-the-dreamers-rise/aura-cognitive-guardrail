const aiService = require('./aiService');
const logger = require('../utils/logger');
const config = require('../config/config');

class DecisionService {
  constructor() {
    this.interventionThreshold = config.analysis.interventionThreshold;
  }

  async analyzeDecision({ decision, persona = 'skeptic', context = {}, metadata = {} }) {
    const startTime = Date.now();
    
    try {
      // Pre-processing: Extract key decision elements
      const decisionElements = this.extractDecisionElements(decision);
      
      // Risk assessment based on persona
      const riskFactors = this.identifyRiskFactors(decision, persona, context);
      
      // Call AI service for analysis
      const aiAnalysis = await aiService.analyzeDecision({
        decision,
        persona,
        context,
        riskFactors,
        decisionElements
      });
      
      // Post-processing: Determine intervention
      const shouldIntervene = this.shouldIntervene(aiAnalysis, riskFactors);
      
      const result = {
        interrupt: shouldIntervene,
        message: shouldIntervene ? aiAnalysis.interventionMessage : null,
        confidence: aiAnalysis.confidence,
        persona,
        reasoning: aiAnalysis.reasoning,
        riskFactors: riskFactors.map(rf => rf.type),
        processingTimeMs: Date.now() - startTime
      };
      
      logger.info('Decision analysis completed', {
        interrupt: result.interrupt,
        confidence: result.confidence,
        riskFactorCount: riskFactors.length,
        processingTimeMs: result.processingTimeMs
      });
      
      return result;
      
    } catch (error) {
      logger.error('Decision analysis service error', {
        error: error.message,
        processingTimeMs: Date.now() - startTime
      });
      throw error;
    }
  }

  extractDecisionElements(decision) {
    // Extract key elements from decision text
    const elements = {
      hasTimeConstraint: /urgent|asap|immediately|deadline|rush/i.test(decision),
      hasFinancialImpact: /\$|cost|budget|expense|revenue|profit/i.test(decision),
      hasUserImpact: /user|customer|client|public/i.test(decision),
      hasSystemImpact: /production|deploy|release|database|server/i.test(decision),
      hasComplianceTerms: /compliance|regulation|audit|legal|gdpr|hipaa/i.test(decision),
      hasRiskTerms: /risk|danger|critical|failure|outage/i.test(decision)
    };
    
    return elements;
  }

  identifyRiskFactors(decision, persona, context) {
    const riskFactors = [];
    const decisionLower = decision.toLowerCase();
    
    // Common risk patterns
    const riskPatterns = {
      production: {
        type: 'production_risk',
        severity: 'high',
        keywords: ['production', 'prod', 'live', 'deploy']
      },
      financial: {
        type: 'financial_risk',
        severity: 'medium',
        keywords: ['budget', 'cost', 'expense', 'money', '$']
      },
      compliance: {
        type: 'compliance_risk',
        severity: 'high',
        keywords: ['compliance', 'regulation', 'audit', 'legal']
      },
      timing: {
        type: 'timing_risk',
        severity: 'medium',
        keywords: ['urgent', 'rush', 'immediately', 'asap']
      },
      data: {
        type: 'data_risk',
        severity: 'high',
        keywords: ['database', 'data', 'delete', 'drop', 'truncate']
      }
    };
    
    // Check for risk patterns
    Object.entries(riskPatterns).forEach(([category, pattern]) => {
      if (pattern.keywords.some(keyword => decisionLower.includes(keyword))) {
        riskFactors.push({
          type: pattern.type,
          severity: pattern.severity,
          category
        });
      }
    });
    
    // Persona-specific risk detection
    if (persona === 'chaos') {
      // Chaos monkey looks for single points of failure
      if (/single|only|one|sole/i.test(decision)) {
        riskFactors.push({
          type: 'single_point_failure',
          severity: 'high',
          category: 'architecture'
        });
      }
    }
    
    return riskFactors;
  }

  shouldIntervene(aiAnalysis, riskFactors) {
    // Multiple factors determine intervention
    const factors = {
      aiConfidence: aiAnalysis.confidence || 0,
      riskCount: riskFactors.length,
      highSeverityRisks: riskFactors.filter(rf => rf.severity === 'high').length
    };
    
    // Intervention logic
    if (factors.highSeverityRisks > 0 && factors.aiConfidence > 0.6) {
      return true;
    }
    
    if (factors.riskCount >= 2 && factors.aiConfidence > 0.5) {
      return true;
    }
    
    if (factors.aiConfidence > this.interventionThreshold) {
      return true;
    }
    
    return false;
  }
}

module.exports = new DecisionService();