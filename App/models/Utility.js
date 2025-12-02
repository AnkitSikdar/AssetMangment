const mongoose = require('mongoose');

const utilitySchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },

  type: { type: String, enum: ['energy', 'water'], required: true, index: true },
  provider: { type: String, required: true, trim: true },
  accountName: { type: String, trim: true },
  accountNumber: { type: String, trim: true },
  billAmount: { type: Number, required: true, min: 0 },
  dueDate: { type: Date, required: true },
  status: { type: String, enum: ['paid', 'unpaid'], default: 'unpaid' },
  docUrl: { type: String }, // Cloudinary document link
}, { timestamps: true });

module.exports = mongoose.model('Utility', utilitySchema);
