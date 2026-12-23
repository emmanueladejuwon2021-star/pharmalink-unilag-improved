const mongoose = require('mongoose');
const { ELIGIBLE_LEVELS } = require('@pharmalink/shared');

const questionSchema = new mongoose.Schema({
  text: { type: String, required: true, trim: true, maxlength: 1000 },
  options: { type: [String], required: true },
  correctIndex: { type: Number, required: true, min: 0 },
  explanation: { type: String, trim: true, maxlength: 1000, default: '' }
});

const quizSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    topic: { type: String, trim: true, maxlength: 100, default: '' },
    dateKey: { type: String, required: true, index: true }, // YYYY-MM-DD (Africa/Lagos)
    targetLevels: { type: [String], enum: [...ELIGIBLE_LEVELS, 'All Levels'], default: ['All Levels'] },
    questions: { type: [questionSchema], required: true },
    status: { type: String, enum: ['draft', 'published'], default: 'draft', index: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
  },
  { timestamps: true }
);

module.exports = mongoose.models.Quiz || mongoose.model('Quiz', quizSchema);
