const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema(
  {
    user:        { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name:        { type: String, required: true, trim: true },
    description: { type: String, trim: true, default: '' },
    is_active:   { type: Boolean, default: true },
  },
  { timestamps: true }
);

// A user cannot have two categories with the same name
categorySchema.index({ user: 1, name: 1 }, { unique: true });

module.exports = mongoose.model('Category', categorySchema);
