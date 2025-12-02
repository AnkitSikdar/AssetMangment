const mongoose = require('mongoose');

const insuranceSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },

  type: { type: String, enum: ['life', 'home'], required: true, index: true },
  company: { type: String, required: true, trim: true },
  policyNumber: { type: String, trim: true },
  coverageAmount: { type: Number, min: 0, required: true },
  premiumAmount: { type: Number, min: 0, required: true },
  renewalDate: { type: Date, required: true },
  docUrl: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Insurance', insuranceSchema);
