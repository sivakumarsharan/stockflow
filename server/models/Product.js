const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    user:            { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name:            { type: String, required: true, trim: true },
    unit:            { type: mongoose.Schema.Types.ObjectId, ref: 'Unit', required: true },
    category:        { type: mongoose.Schema.Types.ObjectId, ref: 'Category', default: null },
    description:     { type: String, trim: true, default: '' },
    image:           { type: String, default: null },   // relative path e.g. uploads/products/xyz.jpg
    quantity:        { type: Number, default: 0, min: 0 },
    min_stock_level: { type: Number, default: null, min: 0 },
    is_active:       { type: Boolean, default: true },
  },
  { timestamps: true }
);

// Virtual: is the product below its minimum stock threshold?
productSchema.virtual('is_low_stock').get(function () {
  if (this.min_stock_level == null) return false;
  return this.quantity <= this.min_stock_level;
});

productSchema.set('toJSON', { virtuals: true });
productSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Product', productSchema);
