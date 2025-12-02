const mongoose = require('mongoose');

const assetSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },

  type: { 
    type: String, 
    enum: ['cash', 'stock'], 
    required: true, 
    index: true 
  },

  name: { type: String, required: true, trim: true },
  institution: { type: String, trim: true },
  balance: { type: Number, default: 0, min: 0 },  // INR
  currency: { type: String, default: 'INR' },     // optional future use
  docUrl: { type: String },                       // Cloudinary
}, { timestamps: true });

module.exports = mongoose.model('Asset', assetSchema);
