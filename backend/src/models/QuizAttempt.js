const mongoose = require('mongoose');

const quizAttemptSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    quiz: { type: mongoose.Schema.Types.ObjectId, ref: 'Quiz', required: true },
    dateKey: { type: String, required: true },
    answers: { type: [Number], default: [] },
    score: { type: Number, required: true },
    total: { type: Number, required: true }
  },
  { timestamps: true }
);

// One attempt per user per day (also guards against races).
quizAttemptSchema.index({ user: 1, dateKey: 1 }, { unique: true });
quizAttemptSchema.index({ user: 1, quiz: 1 }, { unique: true });

module.exports = mongoose.models.QuizAttempt || mongoose.model('QuizAttempt', quizAttemptSchema);
