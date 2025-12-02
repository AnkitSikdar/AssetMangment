// App/models/User.js
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const userSchema = new mongoose.Schema({
  firstName: { type: String, required: true, trim: true },
  lastName: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, index: true, lowercase: true, trim: true },
  phone: { type: String, trim: true },
  country: { type: String, default: 'India', trim: true },
  acceptedTerms: { type: Boolean, default: false },
  role: { type: String, enum: ['user', 'admin'], default: 'user', index: true },

  // Auth fields
  password: { type: String },
  otpHash: { type: String },
  otpExpiresAt: { type: Date },

  // ✅ Profile image field (exact name used in controller)
  avatar: { type: String, default: null },

  // Subscription
  isSubscribed: { type: Boolean, default: false },
  subscriptionPlan: { type: mongoose.Schema.Types.ObjectId, ref: 'SubscriptionPlan' },
  subscriptionEndsAt: { type: Date },

  // Status
  isBlocked: { type: Boolean, default: false, index: true }
}, { timestamps: true });

userSchema.pre('save', async function (next) {
  if (this.isModified('password') && this.password) {
    this.password = await bcrypt.hash(this.password, 10);
  }
  next();
});

module.exports = mongoose.model('User', userSchema);
