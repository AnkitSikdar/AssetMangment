const mongoose = require('mongoose');

const schema = new mongoose.Schema({
  title: { type: String, required: true, unique: true }, // Example: Terms & Conditions
  slug: { type: String, required: true, unique: true },  // Example: terms
  content: { type: String, required: true },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('CMS', schema);
