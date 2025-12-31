require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });

const config = {
  env: process.env.NODE_ENV || 'development',
  
  server: {
    port: parseInt(process.env.PORT) || 8080,
    host: process.env.HOST || '0.0.0.0'
  },
  
  cors: {
    allowedOrigins: process.env.CORS_ORIGINS 
      ? process.env.CORS_ORIGINS.split(',')
      : ['http://localhost:3000', 'http://localhost:8080']
  },
  
  ai: {
    provider: process.env.AI_PROVIDER || 'vertex',
    apiKey: process.env.AI_API_KEY,
    model: process.env.AI_MODEL || 'gemini-1.5-pro',
    maxTokens: parseInt(process.env.AI_MAX_TOKENS) || 500,
    temperature: parseFloat(process.env.AI_TEMPERATURE) || 0.7
  },
  
  vertexai: {
    projectId: process.env.GOOGLE_CLOUD_PROJECT,
    region: process.env.VERTEX_AI_REGION || 'us-central1',
    model: process.env.VERTEX_AI_MODEL || 'gemini-2.0-flash-exp'
  },
  
  logging: {
    level: process.env.LOG_LEVEL || 'info',
    format: process.env.LOG_FORMAT || 'json'
  },
  
  analysis: {
    timeoutMs: parseInt(process.env.ANALYSIS_TIMEOUT_MS) || 10000,
    maxDecisionLength: parseInt(process.env.MAX_DECISION_LENGTH) || 2000,
    interventionThreshold: parseFloat(process.env.INTERVENTION_THRESHOLD) || 0.7
  }
};

// Validation
const requiredEnvVars = [];
const missingVars = requiredEnvVars.filter(varName => !process.env[varName]);

if (missingVars.length > 0) {
  console.error('Missing required environment variables:', missingVars);
  process.exit(1);
}

module.exports = config;