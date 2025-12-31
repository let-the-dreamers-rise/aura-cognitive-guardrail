const express = require('express');
const { speak } = require('../controllers/voiceController');

const router = express.Router();

// POST /api/speak - Convert text to speech
router.post('/', speak);

module.exports = router;
