const mongoose = require('mongoose');

const pointTransactionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    action: { type: String, required: true, index: true },
    points: { type: Number, required: true },
    // Unique per (user, dedupeKey) so the same action on the same target never rewards twice
    dedupeKey: { type: String, required: true },
    meta: { type: mongoose.Schema.Types.Mixed, default: {} }
  },
  { timestamps: true }
);

pointTransactionSchema.index({ user: 1, dedupeKey: 1 }, { unique: true });
pointTransactionSchema.index({ createdAt: -1, points: 1 });

module.exports = mongoose.model('PointTransaction', pointTransactionSchema);
