const mongoose = require('mongoose');

const stockIssueSchema = new mongoose.Schema(
  {
    issue_number: { type: String, required: true, unique: true },
    issued_by:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    issued_to:    { type: String, required: true, trim: true },
    issue_date:   { type: Date, required: true },
    notes:        { type: String, default: '' },
    status:       { type: String, enum: ['draft', 'confirmed'], default: 'draft' },
    confirmed_at: { type: Date, default: null },
  },
  { timestamps: true }
);

// Virtual populate — lets us do .populate('items') even though
// items live in the StockIssueItem collection (foreign key: stock_issue)
stockIssueSchema.virtual('items', {
  ref:          'StockIssueItem',
  localField:   '_id',
  foreignField: 'stock_issue',
});

stockIssueSchema.set('toJSON',   { virtuals: true });
stockIssueSchema.set('toObject', { virtuals: true });

// Auto-generate SI number: SI-2026-001
stockIssueSchema.statics.generateNumber = async function () {
  const year = new Date().getFullYear();
  const start = new Date(`${year}-01-01`);
  const end   = new Date(`${year + 1}-01-01`);
  const count = await this.countDocuments({ createdAt: { $gte: start, $lt: end } });
  return `SI-${year}-${String(count + 1).padStart(3, '0')}`;
};

stockIssueSchema.methods.isConfirmed = function () {
  return this.status === 'confirmed';
};

module.exports = mongoose.model('StockIssue', stockIssueSchema);
