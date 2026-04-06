const mongoose = require('mongoose');

const inventoryTransactionSchema = new mongoose.Schema(
  {
    product:           { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    type:              { type: String, enum: ['addition', 'deduction'], required: true },
    quantity:          { type: Number, required: true },
    previous_quantity: { type: Number, required: true },
    new_quantity:      { type: Number, required: true },
    notes:             { type: String, default: '' },
    user:              { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('InventoryTransaction', inventoryTransactionSchema);
