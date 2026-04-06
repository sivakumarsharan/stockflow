const fs                   = require('fs');
const path                 = require('path');
const Product              = require('../models/Product');
const Unit                 = require('../models/Unit');
const Category             = require('../models/Category');
const InventoryTransaction = require('../models/InventoryTransaction');

// ── Helpers ──────────────────────────────────────────────────

const getPagination = (req) => {
  const page  = Math.max(1, parseInt(req.query.page) || 1);
  const limit = Math.max(1, parseInt(req.query.limit) || 10);
  const skip  = (page - 1) * limit;
  return { page, limit, skip };
};

const deleteImageFile = (imagePath) => {
  if (!imagePath) return;
  const fullPath = path.join(__dirname, '..', imagePath);
  if (fs.existsSync(fullPath)) fs.unlinkSync(fullPath);
};

/**
 * Verify the unit belongs to this user and is active.
 * Returns the unit or throws a formatted error response.
 */
const validateUnit = async (unitId, userId, res) => {
  const unit = await Unit.findById(unitId);
  if (!unit) {
    res.status(404).json({ message: 'Unit not found.' });
    return null;
  }
  if (!unit.user.equals(userId)) {
    res.status(403).json({ message: 'You do not have permission to use this unit.' });
    return null;
  }
  return unit;
};

/**
 * Verify the category belongs to this user (if provided).
 */
const validateCategory = async (categoryId, userId, res) => {
  if (!categoryId) return true; // category is optional
  const cat = await Category.findById(categoryId);
  if (!cat) {
    res.status(404).json({ message: 'Category not found.' });
    return false;
  }
  if (!cat.user.equals(userId)) {
    res.status(403).json({ message: 'You do not have permission to use this category.' });
    return false;
  }
  return true;
};

// ── Controllers ──────────────────────────────────────────────

/**
 * GET /api/products
 * Query params: status=active|inactive|all, paginate=true|false,
 *               search=string, category=id
 */
const getProducts = async (req, res, next) => {
  try {
    const { status = 'all', search = '', category } = req.query;
    const paginate = req.query.paginate !== 'false';

    const filter = { user: req.user._id };

    if (status === 'active')   filter.is_active = true;
    if (status === 'inactive') filter.is_active = false;
    if (category)              filter.category  = category;

    if (search) {
      filter.$or = [
        { name:        { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    // Flat list for dropdowns (active only)
    if (!paginate) {
      filter.is_active = true;
      const products = await Product.find(filter)
        .populate('unit', 'name symbol')
        .populate('category', 'name')
        .sort({ name: 1 });
      return res.json(products);
    }

    const { page, limit, skip } = getPagination(req);
    const [products, total] = await Promise.all([
      Product.find(filter)
        .populate('unit', 'name symbol')
        .populate('category', 'name')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Product.countDocuments(filter),
    ]);

    res.json({
      data:         products,
      current_page: page,
      per_page:     limit,
      total,
      last_page:    Math.ceil(total / limit),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/products
 */
const createProduct = async (req, res, next) => {
  try {
    const { name, unit_id, category_id, description, quantity, min_stock_level } = req.body;

    if (!name || !unit_id) {
      return res.status(400).json({ message: 'Name and unit are required.' });
    }
    if (quantity === undefined || quantity === '') {
      return res.status(400).json({ message: 'Quantity is required.' });
    }

    const unit = await validateUnit(unit_id, req.user._id, res);
    if (!unit) return;

    const catOk = await validateCategory(category_id, req.user._id, res);
    if (!catOk) return;

    const imagePath = req.file ? req.file.path.replace(/\\/g, '/') : null;

    const product = await Product.create({
      user:            req.user._id,
      name,
      unit:            unit_id,
      category:        category_id || null,
      description:     description || '',
      image:           imagePath,
      quantity:        parseFloat(quantity) || 0,
      min_stock_level: min_stock_level ? parseFloat(min_stock_level) : null,
    });

    // Record opening stock transaction
    if (product.quantity > 0) {
      await InventoryTransaction.create({
        product:           product._id,
        type:              'addition',
        quantity:          product.quantity,
        previous_quantity: 0,
        new_quantity:      product.quantity,
        notes:             'Initial stock',
        user:              req.user._id,
      });
    }

    await product.populate([
      { path: 'unit',     select: 'name symbol' },
      { path: 'category', select: 'name' },
    ]);

    res.status(201).json({ message: 'Product created successfully', product });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/products/:id
 */
const getProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate('unit', 'name symbol')
      .populate('category', 'name');

    if (!product) return res.status(404).json({ message: 'Product not found.' });
    if (!product.user.equals(req.user._id)) return res.status(403).json({ message: 'Access denied.' });

    res.json(product);
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/products/:id
 */
const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found.' });
    if (!product.user.equals(req.user._id)) return res.status(403).json({ message: 'Access denied.' });

    const { name, unit_id, category_id, description, min_stock_level } = req.body;

    if (!name || !unit_id) {
      return res.status(400).json({ message: 'Name and unit are required.' });
    }

    const unit = await validateUnit(unit_id, req.user._id, res);
    if (!unit) return;

    const catOk = await validateCategory(category_id, req.user._id, res);
    if (!catOk) return;

    // Handle image replacement
    if (req.file) {
      deleteImageFile(product.image);
      product.image = req.file.path.replace(/\\/g, '/');
    }

    product.name            = name;
    product.unit            = unit_id;
    product.category        = category_id || null;
    product.description     = description || '';
    product.min_stock_level = min_stock_level ? parseFloat(min_stock_level) : null;
    await product.save();

    await product.populate([
      { path: 'unit',     select: 'name symbol' },
      { path: 'category', select: 'name' },
    ]);

    res.json({ message: 'Product updated successfully', product });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/products/:id/toggle-status
 */
const toggleStatus = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found.' });
    if (!product.user.equals(req.user._id)) return res.status(403).json({ message: 'Access denied.' });

    product.is_active = !product.is_active;
    await product.save();

    const status = product.is_active ? 'activated' : 'deactivated';
    await product.populate([
      { path: 'unit',     select: 'name symbol' },
      { path: 'category', select: 'name' },
    ]);

    res.json({ message: `Product ${status} successfully`, product });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/products/:id/add-stock
 */
const addStock = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found.' });
    if (!product.user.equals(req.user._id)) return res.status(403).json({ message: 'Access denied.' });
    if (!product.is_active) return res.status(422).json({ message: 'Cannot add stock to an inactive product.' });

    const { quantity, notes } = req.body;
    if (!quantity || parseFloat(quantity) <= 0) {
      return res.status(400).json({ message: 'Quantity must be greater than 0.' });
    }

    const previousQuantity = product.quantity;
    const newQuantity      = previousQuantity + parseFloat(quantity);

    product.quantity = newQuantity;
    await product.save();

    await InventoryTransaction.create({
      product:           product._id,
      type:              'addition',
      quantity:          parseFloat(quantity),
      previous_quantity: previousQuantity,
      new_quantity:      newQuantity,
      notes:             notes || '',
      user:              req.user._id,
    });

    await product.populate([
      { path: 'unit',     select: 'name symbol' },
      { path: 'category', select: 'name' },
    ]);

    res.json({ message: 'Stock added successfully', product });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/products/:id/deduct-stock
 */
const deductStock = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found.' });
    if (!product.user.equals(req.user._id)) return res.status(403).json({ message: 'Access denied.' });
    if (!product.is_active) return res.status(422).json({ message: 'Cannot deduct stock from an inactive product.' });

    const { quantity, notes } = req.body;
    const qty = parseFloat(quantity);

    if (!qty || qty <= 0) {
      return res.status(400).json({ message: 'Quantity must be greater than 0.' });
    }
    if (qty > product.quantity) {
      return res.status(422).json({
        message: `Insufficient stock. Available: ${product.quantity}`,
      });
    }

    const previousQuantity = product.quantity;
    const newQuantity      = previousQuantity - qty;

    product.quantity = newQuantity;
    await product.save();

    await InventoryTransaction.create({
      product:           product._id,
      type:              'deduction',
      quantity:          qty,
      previous_quantity: previousQuantity,
      new_quantity:      newQuantity,
      notes:             notes || '',
      user:              req.user._id,
    });

    await product.populate([
      { path: 'unit',     select: 'name symbol' },
      { path: 'category', select: 'name' },
    ]);

    res.json({ message: 'Stock deducted successfully', product });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/products/:id/history
 */
const getHistory = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate('unit', 'name symbol')
      .populate('category', 'name');

    if (!product) return res.status(404).json({ message: 'Product not found.' });
    if (!product.user.equals(req.user._id)) return res.status(403).json({ message: 'Access denied.' });

    const { page, limit, skip } = getPagination(req);

    const [transactions, total] = await Promise.all([
      InventoryTransaction.find({ product: product._id })
        .populate('user', 'name email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      InventoryTransaction.countDocuments({ product: product._id }),
    ]);

    res.json({
      product,
      transactions: {
        data:         transactions,
        current_page: page,
        per_page:     limit,
        total,
        last_page:    Math.ceil(total / limit),
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/products/bulk-add
 */
const bulkAdd = async (req, res, next) => {
  try {
    const { items, notes } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'Items array is required.' });
    }

    // Validate all products first before touching the DB
    const products = [];
    for (const item of items) {
      const product = await Product.findById(item.product_id);
      if (!product) return res.status(404).json({ message: `Product not found: ${item.product_id}` });
      if (!product.user.equals(req.user._id)) return res.status(403).json({ message: `Access denied for product: ${product.name}` });
      if (!product.is_active) return res.status(422).json({ message: `Product "${product.name}" is inactive.` });
      products.push({ product, qty: parseFloat(item.quantity) });
    }

    for (const { product, qty } of products) {
      const previousQuantity = product.quantity;
      const newQuantity      = previousQuantity + qty;

      product.quantity = newQuantity;
      await product.save();

      await InventoryTransaction.create({
        product:           product._id,
        type:              'addition',
        quantity:          qty,
        previous_quantity: previousQuantity,
        new_quantity:      newQuantity,
        notes:             notes || '',
        user:              req.user._id,
      });
    }

    res.json({ message: `Stock added to ${items.length} product(s) successfully` });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/products/bulk-deduct
 */
const bulkDeduct = async (req, res, next) => {
  try {
    const { items, notes } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'Items array is required.' });
    }

    // Validate all products first
    const products = [];
    for (const item of items) {
      const product = await Product.findById(item.product_id);
      if (!product) return res.status(404).json({ message: `Product not found: ${item.product_id}` });
      if (!product.user.equals(req.user._id)) return res.status(403).json({ message: `Access denied for product: ${product.name}` });
      if (!product.is_active) return res.status(422).json({ message: `Product "${product.name}" is inactive.` });

      const qty = parseFloat(item.quantity);
      if (product.quantity < qty) {
        return res.status(422).json({
          message: `Insufficient stock for "${product.name}". Available: ${product.quantity}`,
        });
      }
      products.push({ product, qty });
    }

    for (const { product, qty } of products) {
      const previousQuantity = product.quantity;
      const newQuantity      = previousQuantity - qty;

      product.quantity = newQuantity;
      await product.save();

      await InventoryTransaction.create({
        product:           product._id,
        type:              'deduction',
        quantity:          qty,
        previous_quantity: previousQuantity,
        new_quantity:      newQuantity,
        notes:             notes || '',
        user:              req.user._id,
      });
    }

    res.json({ message: `Stock deducted from ${items.length} product(s) successfully` });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProducts,
  createProduct,
  getProduct,
  updateProduct,
  toggleStatus,
  addStock,
  deductStock,
  getHistory,
  bulkAdd,
  bulkDeduct,
};
