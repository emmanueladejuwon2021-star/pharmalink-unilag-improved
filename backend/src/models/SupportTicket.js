const mongoose = require('mongoose');

const TICKET_STATUSES = ['open', 'in_progress', 'resolved', 'closed'];
const TICKET_CATEGORIES = ['account', 'verification', 'content', 'technical', 'other'];
// Allowed status transitions (workflow)
const TICKET_TRANSITIONS = {
  open: ['in_progress', 'resolved', 'closed'],
  in_progress: ['open', 'resolved', 'closed'],
  resolved: ['in_progress', 'closed'],
  closed: ['open']
};

const supportTicketSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    subject: { type: String, required: true, trim: true, maxlength: 150 },
    message: { type: String, required: true, trim: true, maxlength: 3000 },
    category: { type: String, enum: TICKET_CATEGORIES, default: 'other' },
    status: { type: String, enum: TICKET_STATUSES, default: 'open', index: true },
    adminResponse: { type: String, trim: true, maxlength: 3000, default: '' },
    handledBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    resolvedAt: { type: Date }
  },
  { timestamps: true }
);

supportTicketSchema.index({ status: 1, createdAt: -1 });

const model = mongoose.models.SupportTicket || mongoose.model('SupportTicket', supportTicketSchema);
module.exports = model;
module.exports.TICKET_STATUSES = TICKET_STATUSES;
module.exports.TICKET_CATEGORIES = TICKET_CATEGORIES;
module.exports.TICKET_TRANSITIONS = TICKET_TRANSITIONS;
