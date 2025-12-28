const { VertexAI } = require('@google-cloud/vertexai');
const logger = require('../utils/logger');
const config = require('../config/config');

class AIService {
  constructor() {
    this.provider = config.ai.provider;
    this.timeout = config.analysis.timeoutMs;
    
    // Validate required configuration
    if (!config.vertexai.projectId) {
      throw new Error('GOOGLE_CLOUD_PROJECT environment variable is required');
    }
    
    if (!config.vertexai.region) {
      throw new Error('VERTEX_AI_REGION environment variable is required');
    }
    
    if (!config.vertexai.model) {
      throw new Error('VERTEX_AI_MODEL environment variable is required');
    }
    
    console.log('🔧 INITIALIZING VERTEX AI - Gemini 2.0 Flash');
    console.log('Project ID:', config.vertexai.projectId);
    console.log('Region:', config.vertexai.region);
    console.log('Model:', config.vertexai.model);
    
    // Initialize Vertex AI - this MUST succeed or we fail
    try {
      this.vertexAI = new VertexAI({
        project: config.vertexai.projectId,
        location: config.vertexai.region
      });
      
      this.model = this.vertexAI.getGenerativeModel({
        model: config.vertexai.model,
        generationConfig: {
          maxOutputTokens: config.ai.maxTokens,
          temperature: config.ai.temperature,
          topP: 0.8,
          topK: 40
        }
      });
      
      console.log('✅ VERTEX AI INITIALIZED - Gemini 2.0 Flash ready');
      logger.info('Vertex AI Gemini 2.0 Flash initialized successfully', {
        project: config.vertexai.projectId,
        region: config.vertexai.region,
        model: config.vertexai.model
      });
      
    } catch (error) {
      console.error('❌ VERTEX AI INITIALIZATION FAILED:', error.message);
      logger.error('Failed to initialize Vertex AI', { error: error.message });
      throw new Error(`Vertex AI initialization failed: ${error.message}`);
    }
  }

  async analyzeDecision({ decision, persona, context, riskFactors, decisionElements }) {
    const startTime = Date.now();
    
    console.log('🚀 Calling Gemini 2.0 Flash');
    console.log('Decision length:', decision.length);
    console.log('Persona:', persona);
    console.log('Risk factors:', riskFactors.length);
    
    logger.info('Starting Gemini 2.0 Flash analysis', {
      provider: this.provider,
      persona,
      decisionLength: decision.length,
      riskFactorCount: riskFactors.length,
      model: config.vertexai.model
    });
    
    try {
      // Build structured prompt for Gemini 3 Flash
      const prompt = this.buildGeminiPrompt(decision, persona, context, riskFactors, decisionElements);
      
      console.log('📤 Sending request to Gemini 2.0 Flash...');
      console.log('Prompt length:', prompt.length);
      
      // Call Gemini 3 Flash with timeout
      const result = await Promise.race([
        this.model.generateContent(prompt),
        new Promise((_, reject) => 
          setTimeout(() => reject(new Error('GEMINI_TIMEOUT')), this.timeout)
        )
      ]);
      
      console.log('✅ Gemini response received');
      
      const response = result.response;
      let text;
      
      // Handle different response formats for Gemini 2.0
      if (typeof response.text === 'function') {
        text = response.text();
      } else if (response.candidates && response.candidates[0] && response.candidates[0].content) {
        text = response.candidates[0].content.parts[0].text;
      } else if (response.text) {
        text = response.text;
      } else {
        throw new Error('Unable to extract text from Gemini response');
      }
      
      console.log('📝 Raw Gemini response:', text.substring(0, 200) + '...');
      
      logger.info('Gemini 2.0 Flash response received', {
        responseLength: text.length,
        processingTimeMs: Date.now() - startTime
      });
      
      // Parse and validate JSON response
      const geminiAnalysis = this.parseGeminiResponse(text);
      
      // Map to internal format
      const analysis = this.mapGeminiToInternal(geminiAnalysis, persona, Date.now() - startTime);
      
      console.log('🎯 Analysis complete - Risk level:', analysis.riskLevel);
      console.log('🎯 Should intervene:', analysis.riskAssessment.shouldIntervene);
      
      logger.info('Gemini 2.0 Flash analysis completed successfully', {
        riskLevel: analysis.riskLevel,
        shouldIntervene: analysis.riskAssessment.shouldIntervene,
        confidence: analysis.confidence,
        processingTimeMs: Date.now() - startTime
      });
      
      return analysis;
      
    } catch (error) {
      const processingTime = Date.now() - startTime;
      
      console.error('❌ GEMINI 2.0 FLASH FAILED:', error.message);
      logger.error('Gemini 2.0 Flash analysis failed', {
        error: error.message,
        stack: error.stack,
        processingTimeMs: processingTime
      });
      
      // NO FALLBACK - fail loudly
      if (error.message === 'GEMINI_TIMEOUT') {
        throw new Error(`Gemini 2.0 Flash timeout after ${this.timeout}ms - no fallback available`);
      }
      
      throw new Error(`Gemini 2.0 Flash analysis failed: ${error.message} - no fallback available`);
    }
  }

  buildGeminiPrompt(decision, persona, context, riskFactors, decisionElements) {
    const personaInstructions = {
      skeptic: "You are a skeptical analyst who questions assumptions and looks for gaps in reasoning. Focus on unvalidated assumptions, missing data, and logical inconsistencies. Be thorough and critical.",
      auditor: "You are a compliance auditor focused on risk management and regulatory requirements. Focus on policy violations, unauthorized actions, compliance risks, and governance issues.",
      chaos: "You are a chaos engineer who identifies system vulnerabilities and failure modes. Focus on single points of failure, cascading failures, operational risks, and system resilience."
    };
    
    const riskContext = riskFactors.length > 0 
      ? `Identified risk factors: ${riskFactors.map(rf => `${rf.type} (${rf.severity})`).join(', ')}`
      : 'No specific risk factors identified in pre-analysis';
    
    const contextInfo = context && Object.keys(context).length > 0
      ? `Additional context: ${JSON.stringify(context)}`
      : 'No additional context provided';
    
    return `You are AURA, a cognitive guardrail system designed to prevent high-impact human errors in enterprise environments.

ROLE: ${personaInstructions[persona] || personaInstructions.skeptic}

DECISION TO ANALYZE:
"${decision}"

CONTEXT:
${contextInfo}
${riskContext}

ANALYSIS REQUIREMENTS:
1. Determine if this decision requires intervention (interruption)
2. Assess the risk level: low, medium, or high
3. If intervention is needed, provide a calm, authoritative message
4. Provide concise reasoning for your assessment

RESPONSE FORMAT - YOU MUST RESPOND WITH VALID JSON ONLY:

{
  "risk_level": "low|medium|high",
  "should_intervene": true|false,
  "intervention_message": "I may be mistaken, but [specific concern based on your persona]",
  "reasoning_summary": "Brief explanation of key factors that led to this assessment"
}

INTERVENTION MESSAGE RULES:
- Always start with "I may be mistaken, but"
- Be specific about the concern
- Maintain calm, professional tone
- No emojis or casual language
- Focus on the specific risk or issue identified
- Maximum 150 characters

RISK LEVEL GUIDELINES:
- low: Minor issues, best practice violations, low impact
- medium: Moderate operational or business risk, requires attention
- high: Significant potential for system/business impact, immediate attention needed

CRITICAL: Respond with JSON only, no additional text or formatting. The response must be parseable JSON.`;
  }

  parseGeminiResponse(text) {
    try {
      // Clean the response text
      const cleanText = text.trim();
      
      // Try to extract JSON from the response
      let jsonMatch = cleanText.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('No JSON found in Gemini response');
      }
      
      const jsonStr = jsonMatch[0];
      const parsed = JSON.parse(jsonStr);
      
      // Validate required fields
      const required = ['risk_level', 'should_intervene', 'intervention_message', 'reasoning_summary'];
      const missing = required.filter(field => !(field in parsed));
      
      if (missing.length > 0) {
        throw new Error(`Gemini response missing required fields: ${missing.join(', ')}`);
      }
      
      // Validate risk_level values
      if (!['low', 'medium', 'high'].includes(parsed.risk_level)) {
        throw new Error(`Invalid risk_level: ${parsed.risk_level}. Must be low, medium, or high`);
      }
      
      // Validate should_intervene is boolean
      if (typeof parsed.should_intervene !== 'boolean') {
        throw new Error(`Invalid should_intervene: ${parsed.should_intervene}. Must be boolean`);
      }
      
      console.log('✅ Gemini JSON response validated successfully');
      return parsed;
      
    } catch (error) {
      console.error('❌ Failed to parse Gemini response:', error.message);
      console.error('Raw response:', text.substring(0, 500));
      throw new Error(`Gemini response parsing failed: ${error.message}`);
    }
  }

  mapGeminiToInternal(geminiResponse, persona, processingTimeMs) {
    // Map risk level to confidence score
    const riskToConfidence = {
      'low': 0.3,
      'medium': 0.6,
      'high': 0.9
    };
    
    const confidence = riskToConfidence[geminiResponse.risk_level] || 0.5;
    
    return {
      confidence,
      interventionMessage: geminiResponse.should_intervene ? geminiResponse.intervention_message : null,
      reasoning: geminiResponse.reasoning_summary,
      riskLevel: geminiResponse.risk_level,
      riskAssessment: {
        level: geminiResponse.risk_level,
        shouldIntervene: geminiResponse.should_intervene,
        source: 'gemini-3-flash'
      },
      processingTimeMs,
      model: 'gemini-2.0-flash-exp',
      persona
    };
  }
}

module.exports = new AIService();