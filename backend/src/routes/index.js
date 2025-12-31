const express = require('express');
const decisionRoutes = require('./decision');
const voiceRoutes = require('./voice');

const router = express.Router();

// API version info
router.get('/', (req, res) => {
  res.json({
    service: 'AURA Cognitive Guardrail API',
    version: '1.0.0',
    status: 'operational',
    endpoints: {
      'POST /api/analyze-decision': 'Analyze a decision for potential risks',
      'POST /api/speak': 'Convert text to speech using ElevenLabs',
      'GET /health': 'Health check endpoint'
    },
    timestamp: new Date().toISOString()
  });
});

// Decision analysis routes
router.use('/analyze-decision', decisionRoutes);

// Voice/TTS routes
router.use('/speak', voiceRoutes);

module.exports = router;