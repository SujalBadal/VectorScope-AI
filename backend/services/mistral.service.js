const axios = require('axios');

const MISTRAL_API_KEY = process.env.MISTRAL_API_KEY;
const MISTRAL_URL = 'https://api.mistral.ai/v1';

// We'll use mistral-embed for embeddings and a text model for generation
const EMBED_MODEL = process.env.EMBED_MODEL || 'mistral-embed';
const GENERATION_MODEL = process.env.GENERATION_MODEL || 'mistral-large-latest';

const mistralService = {
  /**
   * Generates embedding array for a given text
   */
  async getEmbedding(text) {
    if (!MISTRAL_API_KEY || MISTRAL_API_KEY === 'your_mistral_key_here') {
      throw new Error('MISTRAL_API_KEY is not configured in .env');
    }
    
    try {
      const response = await axios.post(`${MISTRAL_URL}/embeddings`, {
        model: EMBED_MODEL,
        input: [text]
      }, {
        headers: {
          'Authorization': `Bearer ${MISTRAL_API_KEY}`,
          'Content-Type': 'application/json'
        }
      });
      return response.data.data[0].embedding;
    } catch (error) {
      console.error('Error generating embedding from Mistral:', error.response?.data || error.message);
      throw new Error('Failed to generate embedding via Mistral AI');
    }
  },

  /**
   * Generates an answer based on context and question
   */
  async generateAnswer(prompt) {
    if (!MISTRAL_API_KEY || MISTRAL_API_KEY === 'your_mistral_key_here') {
      throw new Error('MISTRAL_API_KEY is not configured in .env');
    }
    
    try {
      const response = await axios.post(`${MISTRAL_URL}/chat/completions`, {
        model: GENERATION_MODEL,
        messages: [{ role: 'user', content: prompt }]
      }, {
        headers: {
          'Authorization': `Bearer ${MISTRAL_API_KEY}`,
          'Content-Type': 'application/json'
        }
      });
      return response.data.choices[0].message.content;
    } catch (error) {
      console.error('Error generating answer from Mistral:', error.response?.data || error.message);
      throw new Error('Failed to generate answer via Mistral AI');
    }
  }
};

module.exports = mistralService;
