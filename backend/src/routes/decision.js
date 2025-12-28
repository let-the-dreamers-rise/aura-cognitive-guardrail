const express = require('express');
const { validateRequest, analyzeDecisionSchema } = require('../middleware/validation');
const decisionController = require('../controllers/decisionController');

const router = express.Router();

// POST /api/analyze-decision
router.post('/', 
  validateRequest(analyzeDecisionSchema),
  decisionController.analyzeDecision
);

module.exports = router;