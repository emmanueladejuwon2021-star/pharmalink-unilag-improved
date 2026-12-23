const mongoose = require('mongoose');
const { ELIGIBLE_LEVELS } = require('@pharmalink/shared');

const questionSchema = new mongoose.Schema({
  text: { type: String, required: true, trim: true, maxlength: 1000 },
  options: { type: [String], required: true },
  correctIndex: { type: Number, required: true, min: 0 },
  explanation: { type: String, trim: true, maxlength: 1000, default: '' }
});

const questSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, trim: true, maxlength: 1000, default: '' },
    difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' },
    targetLevels: { type: [String], enum: [...ELIGIBLE_LEVELS, 'All Levels'], default: ['All Levels'] },
    questions: { type: [questionSchema], required: true },
    passMark: { type: Number, min: 1, max: 100, default: 70 }, // percent
    rewardPoints: { type: Number, min: 0, max: 1000, default: 20 },
    startsAt: { type: Date, required: true },
    endsAt: { type: Date, required: true },
    status: { type: String, enum: ['draft', 'published'], default: 'draft', index: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
  },
  { timestamps: true }
);

module.exports = mongoose.models.Quest || mongoose.model('Quest', questSchema);
