const mongoose = require('mongoose');

const quizStreakSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    currentStreak: { type: Number, default: 0 },
    longestStreak: { type: Number, default: 0 },
    lastDateKey: { type: String, default: '' },
    totalAttempts: { type: Number, default: 0 }
  },
  { timestamps: true }
);

module.exports = mongoose.models.QuizStreak || mongoose.model('QuizStreak', quizStreakSchema);
