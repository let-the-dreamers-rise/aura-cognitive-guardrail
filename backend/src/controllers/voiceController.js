const { textToSpeech } = require('../services/voiceService');
const logger = require('../utils/logger');

/**
 * POST /api/speak
 * Convert text to speech using ElevenLabs
 */
async function speak(req, res, next) {
  try {
    const { text, persona = 'skeptic' } = req.body;

    if (!text || typeof text !== 'string') {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'text field is required and must be a string'
      });
    }

    if (text.length > 5000) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'text exceeds maximum length of 5000 characters'
      });
    }

    const validPersonas = ['skeptic', 'auditor', 'chaos'];
    if (!validPersonas.includes(persona)) {
      return res.status(400).json({
        error: 'Bad Request',
        message: `persona must be one of: ${validPersonas.join(', ')}`
      });
    }

    logger.info('Processing speak request', { persona, textLength: text.length });

    const audioBuffer = await textToSpeech(text, persona);

    res.set({
      'Content-Type': 'audio/mpeg',
      'Content-Length': audioBuffer.length,
      'Cache-Control': 'no-cache'
    });

    res.send(audioBuffer);
  } catch (error) {
    logger.error('Speak endpoint failed', { error: error.message });
    next(error);
  }
}

module.exports = { speak };
