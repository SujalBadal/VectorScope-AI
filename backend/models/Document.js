const mongoose = require('mongoose');

const documentSchema = new mongoose.Schema({
  filename: { type: String, required: false },
  text: { type: String, required: true },
  embedding: { type: [Number], required: true }, 
}, { timestamps: true });

module.exports = mongoose.model('Document', documentSchema);
