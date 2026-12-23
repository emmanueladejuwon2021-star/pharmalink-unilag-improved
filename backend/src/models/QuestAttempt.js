const mongoose = require('mongoose');

const questAttemptSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    quest: { type: mongoose.Schema.Types.ObjectId, ref: 'Quest', required: true },
    answers: { type: [Number], default: [] },
    score: { type: Number, required: true },
    total: { type: Number, required: true },
    passed: { type: Boolean, required: true },
    pointsAwarded: { type: Number, default: 0 }
  },
  { timestamps: true }
);

// A quest can be completed/attempted once per user.
questAttemptSchema.index({ user: 1, quest: 1 }, { unique: true });

module.exports = mongoose.models.QuestAttempt || mongoose.model('QuestAttempt', questAttemptSchema);
