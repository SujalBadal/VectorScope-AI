const Document = require('../models/Document');
const aiService = require('../services/mistral.service');
const vectorService = require('../services/vector.service');

const docController = {
  // POST /doc/insert
  async insertDoc(req, res) {
    try {
      const { text, filename } = req.body;
      if (!text) {
        return res.status(400).json({ error: 'Text is required' });
      }

      // Generate embedding using Mistral
      const embedding = await aiService.getEmbedding(text);

      // Save to database
      const newDoc = new Document({
        text,
        filename: filename || 'Unknown',
        embedding
      });
      await newDoc.save();

      res.status(201).json({ message: 'Document inserted successfully', id: newDoc._id });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Server error during document insertion' });
    }
  },

  // GET /doc/list
  async listDocs(req, res) {
    try {
      // List all documents (without embeddings to save bandwidth)
      const docs = await Document.find({}, { embedding: 0 }).sort({ createdAt: -1 });
      res.status(200).json(docs);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Server error during listing documents' });
    }
  },

  // DELETE /doc/delete/:id
  async deleteDoc(req, res) {
    try {
      const { id } = req.params;
      const result = await Document.findByIdAndDelete(id);
      
      if (!result) {
        return res.status(404).json({ error: 'Document not found' });
      }

      res.status(200).json({ message: 'Document deleted successfully' });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Server error during deletion' });
    }
  },

  // POST /doc/ask
  async askQuestion(req, res) {
    try {
      const { question } = req.body;
      if (!question) {
        return res.status(400).json({ error: 'Question is required' });
      }

      // 1. Embed the query
      const queryEmbedding = await aiService.getEmbedding(question);

      // 2. Retrieve top K similar context
      const topDocs = await vectorService.similaritySearch(queryEmbedding, 3);
      
      const contextText = topDocs.map(doc => doc.text).join('\n\n');

      // 3. Construct prompt for LLM
      const prompt = `You are a helpful AI assistant. Use the following context to answer the user's question. If you cannot find the answer in the context, just say that you don't know based on the provided context.\n\nContext:\n${contextText}\n\nQuestion: ${question}\n\nAnswer:`;

      // 4. Generate answer
      const answer = await aiService.generateAnswer(prompt);

      res.status(200).json({
        answer,
        context: topDocs // Return what we found for transparency/UI
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Server error during answering' });
    }
  }
};

module.exports = docController;
