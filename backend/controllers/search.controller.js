const aiService = require('../services/mistral.service');
const vectorService = require('../services/vector.service');

const searchController = {
  // GET /search?q=query_string
  async searchDocs(req, res) {
    try {
      const query = req.query.q;
      if (!query) {
        return res.status(400).json({ error: 'Query parameter "q" is required' });
      }

      // Embed query
      const queryEmbedding = await aiService.getEmbedding(query);

      // Similarity Search
      const results = await vectorService.similaritySearch(queryEmbedding, 5);

      res.status(200).json({ results });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Server error during search' });
    }
  }
};

module.exports = searchController;
