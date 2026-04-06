const StockIssue           = require('../models/StockIssue');
const StockIssueItem       = require('../models/StockIssueItem');
const Product              = require('../models/Product');
const InventoryTransaction = require('../models/InventoryTransaction');

const getPagination = (req) => {
  const page  = Math.max(1, parseInt(req.query.page) || 1);
  const limit = Math.max(1, parseInt(req.query.limit) || 10);
  const skip  = (page - 1) * limit;
  return { page, limit, skip };
};

// Fetch a StockIssue with items fully populated — avoids strictPopulate issues
const getPopulatedIssue = async (issueId) => {
  const issue = await StockIssue.findById(issueId).populate('issued_by', 'name email').lean();
  if (!issue) return null;

  const items = await StockIssueItem.find({ stock_issue: issueId })
    .populate({
      path:     'product',
      populate: [
        { path: 'unit',     select: 'name symbol' },
        { path: 'category', select: 'name' },
      ],
    })
    .lean();

  return { ...issue, items };
};

const validateItems = async (items, userId, res) => {
  const validated = [];
  const seenIds   = new Set();

  for (const item of items) {
    if (seenIds.has(String(item.product_id))) {
      res.status(400).json({ message: 'Duplicate product IDs are not allowed in items.' });
      return null;
    }
    seenIds.add(String(item.product_id));

    const product = await Product.findById(item.product_id).populate('unit', 'name symbol');
    if (!product) {
      res.status(404).json({ message: `Product not found: ${item.product_id}` });
      return null;
    }
    if (!product.user.equals(userId)) {
      res.status(403).json({ message: `Access denied for product: ${product.name}` });
      return null;
    }
    if (!product.is_active) {
      res.status(422).json({ message: `Product "${product.name}" is inactive.` });
      return null;
    }

    const qty = parseFloat(item.quantity_issued);
    if (product.quantity < qty) {
      res.status(422).json({
        message: `Insufficient stock for "${product.name}". Available: ${product.quantity} ${product.unit?.symbol || ''}`,
      });
      return null;
    }

    validated.push({ product, quantity_issued: qty, notes: item.notes || '' });
  }

  return validated;
};

const getStockIssues = async (req, res, next) => {
  try {
    const { status = 'all', search = '' } = req.query;
    const { page, limit, skip } = getPagination(req);

    const filter = { issued_by: req.user._id };
    if (status !== 'all') filter.status = status;
    if (search) {
      filter.$or = [
        { issue_number: { $regex: search, $options: 'i' } },
        { issued_to:    { $regex: search, $options: 'i' } },
      ];
    }

    const [issueDocs, total] = await Promise.all([
      StockIssue.find(filter)
        .populate('issued_by', 'name email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      StockIssue.countDocuments(filter),
    ]);

    const issues = await Promise.all(
      issueDocs.map(async (issue) => {
        const items = await StockIssueItem.find({ stock_issue: issue._id }).lean();
        return { ...issue, items };
      })
    );

    res.json({
      data:         issues,
      current_page: page,
      per_page:     limit,
      total,
      last_page:    Math.ceil(total / limit),
    });
  } catch (error) {
    next(error);
  }
};

const createStockIssue = async (req, res, next) => {
  try {
    const { issued_to, issue_date, notes, items } = req.body;

    if (!issued_to || !issue_date || !items || items.length === 0) {
      return res.status(400).json({ message: 'Issued to, issue date, and at least one item are required.' });
    }

    const validatedItems = await validateItems(items, req.user._id, res);
    if (!validatedItems) return;

    const issue_number = await StockIssue.generateNumber();

    const issue = await StockIssue.create({
      issue_number,
      issued_by:  req.user._id,
      issued_to,
      issue_date: new Date(issue_date),
      notes:      notes || '',
      status:     'draft',
    });

    await StockIssueItem.insertMany(
      validatedItems.map((v) => ({
        stock_issue:     issue._id,
        product:         v.product._id,
        quantity_issued: v.quantity_issued,
        notes:           v.notes,
      }))
    );

    const populated = await getPopulatedIssue(issue._id);
    res.status(201).json({ message: 'Stock Issue created successfully', issue: populated });
  } catch (error) {
    next(error);
  }
};

const getStockIssue = async (req, res, next) => {
  try {
    const issue = await getPopulatedIssue(req.params.id);
    if (!issue) return res.status(404).json({ message: 'Stock Issue not found.' });
    if (issue.issued_by._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied.' });
    }
    res.json(issue);
  } catch (error) {
    next(error);
  }
};

const updateStockIssue = async (req, res, next) => {
  try {
    const issue = await StockIssue.findById(req.params.id);
    if (!issue) return res.status(404).json({ message: 'Stock Issue not found.' });
    if (!issue.issued_by.equals(req.user._id)) return res.status(403).json({ message: 'Access denied.' });
    if (issue.isConfirmed()) return res.status(422).json({ message: 'Confirmed Stock Issue cannot be edited.' });

    const { issued_to, issue_date, notes, items } = req.body;

    if (!issued_to || !issue_date || !items || items.length === 0) {
      return res.status(400).json({ message: 'Issued to, issue date, and at least one item are required.' });
    }

    const validatedItems = await validateItems(items, req.user._id, res);
    if (!validatedItems) return;

    issue.issued_to  = issued_to;
    issue.issue_date = new Date(issue_date);
    issue.notes      = notes || '';
    await issue.save();

    await StockIssueItem.deleteMany({ stock_issue: issue._id });
    await StockIssueItem.insertMany(
      validatedItems.map((v) => ({
        stock_issue:     issue._id,
        product:         v.product._id,
        quantity_issued: v.quantity_issued,
        notes:           v.notes,
      }))
    );

    const populated = await getPopulatedIssue(issue._id);
    res.json({ message: 'Stock Issue updated successfully', issue: populated });
  } catch (error) {
    next(error);
  }
};

const confirmStockIssue = async (req, res, next) => {
  try {
    const issue = await StockIssue.findById(req.params.id);
    if (!issue) return res.status(404).json({ message: 'Stock Issue not found.' });
    if (!issue.issued_by.equals(req.user._id)) return res.status(403).json({ message: 'Access denied.' });
    if (issue.isConfirmed()) return res.status(422).json({ message: 'Stock Issue is already confirmed.' });

    const items = await StockIssueItem.find({ stock_issue: issue._id }).populate({
      path: 'product', populate: { path: 'unit', select: 'name symbol' },
    });

    if (items.length === 0) return res.status(422).json({ message: 'Cannot confirm a Stock Issue with no items.' });

    // Final stock check
    for (const item of items) {
      const product = await Product.findById(item.product._id);
      if (product.quantity < item.quantity_issued) {
        return res.status(422).json({
          message: `Insufficient stock for "${product.name}". Available: ${product.quantity} ${item.product.unit?.symbol || ''}`,
        });
      }
    }

    for (const item of items) {
      const product          = await Product.findById(item.product._id);
      const previousQuantity = product.quantity;
      const newQuantity      = previousQuantity - item.quantity_issued;

      product.quantity = newQuantity;
      await product.save();

      await InventoryTransaction.create({
        product:           product._id,
        type:              'deduction',
        quantity:          item.quantity_issued,
        previous_quantity: previousQuantity,
        new_quantity:      newQuantity,
        notes:             `SI: ${issue.issue_number} | Issued to: ${issue.issued_to}`,
        user:              req.user._id,
      });
    }

    issue.status       = 'confirmed';
    issue.confirmed_at = new Date();
    await issue.save();

    const populated = await getPopulatedIssue(issue._id);
    res.json({ message: 'Stock Issue confirmed. Stock has been deducted.', issue: populated });
  } catch (error) {
    next(error);
  }
};

module.exports = { getStockIssues, createStockIssue, getStockIssue, updateStockIssue, confirmStockIssue };
