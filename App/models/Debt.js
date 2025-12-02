const mongoose = require('mongoose');

const debtSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  type: { type: String, enum: ['credit-card', 'mortgage'], required: true, index: true },
  institution: { type: String, required: true, trim: true },
  accountName: { type: String, trim: true },
  principalAmount: { type: Number, min: 0, required: true },
  outstandingAmount: { type: Number, min: 0, required: true },
  interestRate: { type: Number, min: 0, max: 100 },
  dueDate: { type: Date, required: true },
  docUrl: { type: String },
}, { timestamps: true });

module.exports = mongoose.model('Debt', debtSchema);
