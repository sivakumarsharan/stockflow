const mongoose = require('mongoose');

const stockIssueItemSchema = new mongoose.Schema(
  {
    stock_issue:     { type: mongoose.Schema.Types.ObjectId, ref: 'StockIssue', required: true },
    product:         { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    quantity_issued: { type: Number, required: true, min: 0.01 },
    notes:           { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('StockIssueItem', stockIssueItemSchema);
