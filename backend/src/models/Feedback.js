const mongoose = require('mongoose');

const FEEDBACK_TYPES = ['suggestion', 'bug', 'compliment', 'other'];
const FEEDBACK_STATUSES = ['new', 'reviewed', 'actioned', 'dismissed'];

const feedbackSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    type: { type: String, enum: FEEDBACK_TYPES, default: 'suggestion' },
    rating: { type: Number, min: 1, max: 5 },
    message: { type: String, required: true, trim: true, maxlength: 2000 },
    status: { type: String, enum: FEEDBACK_STATUSES, default: 'new', index: true },
    adminNote: { type: String, trim: true, maxlength: 1000, default: '' }
  },
  { timestamps: true }
);

const model = mongoose.models.Feedback || mongoose.model('Feedback', feedbackSchema);
module.exports = model;
module.exports.FEEDBACK_TYPES = FEEDBACK_TYPES;
module.exports.FEEDBACK_STATUSES = FEEDBACK_STATUSES;
