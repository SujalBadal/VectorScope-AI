const Document = require('../models/Document');

/**
 * Calculates Cosine Similarity between two text vectors
 */
function cosineSimilarity(vecA, vecB) {
  let dotProduct = 0.0;
  let normA = 0.0;
  let normB = 0.0;
  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }
  if (normA === 0 || normB === 0) return 0;
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

const vectorService = {
  /**
   * Search for top K most similar documents matching the query parameter
   */
  similaritySearch: async function(queryEmbedding, topK = 3, threshold = 0.7) {
    const allDocs = await Document.find({});
    if (!allDocs || allDocs.length === 0) return [];

    let scoredDocs = allDocs.map(doc => ({
      id: doc._id,
      text: doc.text,
      filename: doc.filename,
      score: cosineSimilarity(queryEmbedding, doc.embedding)
    }));

    // Filter out low quality semantic relationships
    scoredDocs = scoredDocs.filter(doc => doc.score >= threshold);
    scoredDocs.sort((a, b) => b.score - a.score);
    return scoredDocs.slice(0, topK);
  },

  /**
   * Identical to similaritySearch but returns the raw embeddings for graphical projections
   */
  similaritySearchWithEmbeddings: async function(queryEmbedding, topK = 3, threshold = 0.7) {
    const allDocs = await Document.find({});
    if (!allDocs || allDocs.length === 0) return [];

    let scoredDocs = allDocs.map(doc => ({
      id: doc._id,
      title: doc.filename,
      score: cosineSimilarity(queryEmbedding, doc.embedding),
      embedding: doc.embedding
    }));

    scoredDocs = scoredDocs.filter(doc => doc.score >= threshold);
    scoredDocs.sort((a, b) => b.score - a.score);
    return scoredDocs.slice(0, topK);
  }
};

module.exports = vectorService;
