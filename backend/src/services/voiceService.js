const axios = require('axios');
const logger = require('../utils/logger');

// ElevenLabs voice IDs mapped to personas
// Using premade voices that work with eleven_multilingual_v2
const PERSONA_VOICE_MAP = {
  skeptic: 'cjVigY5qzO86Huf0OWal',    // Eric - Smooth, Trustworthy
  auditor: 'onwK4e9ZLuTAKqWW03F9',    // Daniel - Steady Broadcaster  
  chaos: 'N2lVS1w4EtoT3dr4eOWO'       // Callum - Husky Trickster
};

const ELEVENLABS_API_URL = 'https://api.elevenlabs.io/v1';

/**
 * Convert text to speech using ElevenLabs API
 * @param {string} text - Text to convert to speech
 * @param {string} persona - Persona type (skeptic, auditor, chaos)
 * @returns {Promise<Buffer>} - Audio buffer (MP3)
 */
async function textToSpeech(text, persona = 'skeptic') {
  const apiKey = process.env.ELEVENLABS_API_KEY;
  
  // Debug: log key info (first/last 4 chars only for security)
  logger.info('API Key debug', {
    keyExists: !!apiKey,
    keyLength: apiKey?.length,
    keyPreview: apiKey ? `${apiKey.substring(0, 4)}...${apiKey.substring(apiKey.length - 4)}` : 'none'
  });
  
  if (!apiKey) {
    logger.error('ELEVENLABS_API_KEY not configured');
    throw new Error('ElevenLabs API key not configured');
  }

  const voiceId = PERSONA_VOICE_MAP[persona] || PERSONA_VOICE_MAP.skeptic;
  
  logger.info('Converting text to speech', { 
    persona, 
    voiceId, 
    textLength: text.length 
  });

  try {
    const response = await axios({
      method: 'POST',
      url: `${ELEVENLABS_API_URL}/text-to-speech/${voiceId}`,
      headers: {
        'Accept': 'audio/mpeg',
        'Content-Type': 'application/json',
        'xi-api-key': apiKey
      },
      data: {
        text: text,
        model_id: 'eleven_multilingual_v2',
        voice_settings: {
          stability: 0.5,
          similarity_boost: 0.75
        }
      },
      responseType: 'arraybuffer',
      timeout: 30000
    });

    logger.info('TTS conversion successful', { 
      audioSize: response.data.length 
    });

    return Buffer.from(response.data);
  } catch (error) {
    logger.error('ElevenLabs TTS failed', {
      status: error.response?.status,
      message: error.message
    });
    
    if (error.response?.status === 401) {
      throw new Error('Invalid ElevenLabs API key');
    }
    if (error.response?.status === 429) {
      throw new Error('ElevenLabs rate limit exceeded');
    }
    
    throw new Error(`ElevenLabs TTS failed: ${error.message}`);
  }
}

module.exports = { textToSpeech, PERSONA_VOICE_MAP };
