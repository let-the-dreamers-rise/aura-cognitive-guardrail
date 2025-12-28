const express = require('express');
const decisionRoutes = require('./decision');

const router = express.Router();

// API version info
router.get('/', (req, res) => {
  res.json({
    service: 'AURA Cognitive Guardrail API',
    version: '1.0.0',
    status: 'operational',
    endpoints: {
      'POST /api/analyze-decision': 'Analyze a decision for potential risks',
      'GET /health': 'Health check endpoint'
    },
    timestamp: new Date().toISOString()
  });
});

// Decision analysis routes
router.use('/analyze-decision', decisionRoutes);

module.exports = router;