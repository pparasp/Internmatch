const mongoose = require('mongoose');

const logSchema = new mongoose.Schema({
  level: { type: String, enum: ['info', 'warn', 'error'], default: 'info' },
  message: { type: String, required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  meta: { type: mongoose.Schema.Types.Mixed, default: {} },
  timestamp: { type: Date, default: Date.now, expires: '30d' }, // TTL: 30 days
});

logSchema.index({ timestamp: -1 });
logSchema.index({ level: 1 });

module.exports = mongoose.model('Log', logSchema);
