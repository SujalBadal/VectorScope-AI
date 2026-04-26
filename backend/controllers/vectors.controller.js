const Document = require('../models/Document');

const vectorsController = {
  // GET /api/vectors
  async getVectors(req, res) {
    try {
      // Fetch all documents from MongoDB, selecting only title/filename and embedding
      // We exclude `text` to save bandwidth
      const docs = await Document.find({}, { filename: 1, embedding: 1, _id: 1 });
      
      const response = docs.map(doc => ({
        id: doc._id,
        title: doc.filename || 'Untitled',
        embedding: doc.embedding
      }));

      res.status(200).json(response);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Server error fetching vectors' });
    }
  },

  // POST /api/vectors/query
  async queryVectors(req, res) {
    try {
      const { question, k = 3 } = req.body;
      if (!question) {
        return res.status(400).json({ error: 'Question is required' });
      }

      const aiService = require('../services/mistral.service');
      const vectorService = require('../services/vector.service');

      // 1. Embed Question
      const queryEmbedding = await aiService.getEmbedding(question);

      // 2. Obtain Top K Matches structurally injected with their Embeddings
      const topDocs = await vectorService.similaritySearchWithEmbeddings(queryEmbedding, k);

      res.status(200).json({
        queryEmbedding,
        topK: topDocs
      });

    } catch (err) {
       console.error(err);
       res.status(500).json({ error: 'Failed to process semantic vector query' });
    }
  }
};

module.exports = vectorsController;
