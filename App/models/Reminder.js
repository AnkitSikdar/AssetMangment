const mongoose = require('mongoose');

const reminderSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },

  // which resource this reminder relates to (asset, debt, insurance, utility, transition, custom)
  refType: { type: String, enum: ['asset','debt','insurance','utility','transition','custom'], required: true, index: true },
  refId: { type: mongoose.Schema.Types.ObjectId, default: null }, // optional reference id

  // when to remind (exact timestamp)
  remindAt: { type: Date, required: true, index: true },

  // recurrence: none / daily / weekly / monthly / yearly
  recurrence: { type: String, enum: ['none','daily','weekly','monthly','yearly'], default: 'none' },

  // channel(s) - for now support email and internal notification flag
  channelEmail: { type: Boolean, default: true },
  channelNotification: { type: Boolean, default: false },

  // reminder content
  subject: { type: String, required: true, trim: true },
  message: { type: String, required: true, trim: true },

  // status
  sent: { type: Boolean, default: false },
  lastSentAt: { type: Date, default: null },

  // soft-delete support
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('Reminder', reminderSchema);
