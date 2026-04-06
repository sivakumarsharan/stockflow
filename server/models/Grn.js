const mongoose = require('mongoose');

const grnSchema = new mongoose.Schema(
  {
    grn_number:    { type: String, required: true, unique: true },
    received_by:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    source:        { type: String, required: true, trim: true },
    received_date: { type: Date, required: true },
    notes:         { type: String, default: '' },
    status:        { type: String, enum: ['draft', 'confirmed'], default: 'draft' },
    confirmed_at:  { type: Date, default: null },
  },
  { timestamps: true }
);

// Virtual populate — lets us do .populate('items') even though
// items live in the GrnItem collection (foreign key: grn)
grnSchema.virtual('items', {
  ref:          'GrnItem',
  localField:   '_id',
  foreignField: 'grn',
});

// Include virtuals when converting to JSON / Object
grnSchema.set('toJSON',   { virtuals: true });
grnSchema.set('toObject', { virtuals: true });

// Auto-generate GRN number: GRN-2026-001
grnSchema.statics.generateNumber = async function () {
  const year = new Date().getFullYear();
  const start = new Date(`${year}-01-01`);
  const end   = new Date(`${year + 1}-01-01`);
  const count = await this.countDocuments({ createdAt: { $gte: start, $lt: end } });
  return `GRN-${year}-${String(count + 1).padStart(3, '0')}`;
};

grnSchema.methods.isConfirmed = function () {
  return this.status === 'confirmed';
};

module.exports = mongoose.model('Grn', grnSchema);
