const mongoose = require('mongoose');

const grnItemSchema = new mongoose.Schema(
  {
    grn:               { type: mongoose.Schema.Types.ObjectId, ref: 'Grn', required: true },
    product:           { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    quantity_received: { type: Number, required: true, min: 0.01 },
    notes:             { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('GrnItem', grnItemSchema);
