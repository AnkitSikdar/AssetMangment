const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },

  // system, reminder, admin, access, etc.
  type: { type: String, enum: ['system','reminder','admin','access'], default: 'system', index: true },

  title: { type: String, required: true, trim: true },
  message: { type: String, required: true, trim: true },

  // related resource (optional)
  refType: { type: String, enum: ['asset','debt','insurance','utility','transition','reminder','none'], default: 'none' },
  refId: { type: mongoose.Schema.Types.ObjectId, default: null },

  isRead: { type: Boolean, default: false },
  readAt: { type: Date, default: null },

  isDeleted: { type: Boolean, default: false },
}, { timestamps: true });

module.exports = mongoose.model('Notification', notificationSchema);
