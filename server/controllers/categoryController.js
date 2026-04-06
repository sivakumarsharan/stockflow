const Category = require('../models/Category');
const Product  = require('../models/Product');

// ── Helpers ──────────────────────────────────────────────────

const getPagination = (req) => {
  const page  = Math.max(1, parseInt(req.query.page) || 1);
  const limit = Math.max(1, parseInt(req.query.limit) || 10);
  const skip  = (page - 1) * limit;
  return { page, limit, skip };
};

// ── Controllers ──────────────────────────────────────────────

/**
 * GET /api/categories
 * Query params: status=active|inactive|all, paginate=true|false, search=string
 */
const getCategories = async (req, res, next) => {
  try {
    const { status = 'all', search = '' } = req.query;
    const paginate = req.query.paginate !== 'false';

    const filter = { user: req.user._id };

    if (status === 'active')   filter.is_active = true;
    if (status === 'inactive') filter.is_active = false;

    if (search) {
      filter.$or = [
        { name:        { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    // Flat list for dropdowns (active only, no pagination)
    if (!paginate) {
      filter.is_active = true;
      const categories = await Category.find(filter).sort({ name: 1 });
      return res.json(categories);
    }

    const { page, limit, skip } = getPagination(req);
    const [categories, total] = await Promise.all([
      Category.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Category.countDocuments(filter),
    ]);

    res.json({
      data:         categories,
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
 * POST /api/categories
 */
const createCategory = async (req, res, next) => {
  try {
    const { name, description } = req.body;

    if (!name) {
      return res.status(400).json({ message: 'Category name is required.' });
    }

    const existing = await Category.findOne({ user: req.user._id, name: name.trim() });
    if (existing) {
      return res.status(400).json({ message: `A category named "${name}" already exists.` });
    }

    const category = await Category.create({
      user: req.user._id,
      name,
      description: description || '',
    });

    res.status(201).json({ message: 'Category created successfully', category });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/categories/:id
 */
const getCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) return res.status(404).json({ message: 'Category not found.' });
    if (!category.user.equals(req.user._id)) return res.status(403).json({ message: 'Access denied.' });

    res.json(category);
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/categories/:id
 */
const updateCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) return res.status(404).json({ message: 'Category not found.' });
    if (!category.user.equals(req.user._id)) return res.status(403).json({ message: 'Access denied.' });

    const { name, description } = req.body;
    if (!name) {
      return res.status(400).json({ message: 'Category name is required.' });
    }

    // Uniqueness check (exclude self)
    const existing = await Category.findOne({
      user: req.user._id,
      name: name.trim(),
      _id:  { $ne: category._id },
    });
    if (existing) {
      return res.status(400).json({ message: `A category named "${name}" already exists.` });
    }

    category.name        = name;
    category.description = description || '';
    await category.save();

    res.json({ message: 'Category updated successfully', category });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/categories/:id/toggle-status
 */
const toggleStatus = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) return res.status(404).json({ message: 'Category not found.' });
    if (!category.user.equals(req.user._id)) return res.status(403).json({ message: 'Access denied.' });

    // Prevent deactivating if active products still use it
    if (category.is_active) {
      const activeProducts = await Product.countDocuments({
        category:  category._id,
        user:      req.user._id,
        is_active: true,
      });
      if (activeProducts > 0) {
        return res.status(422).json({
          message: `Cannot deactivate. ${activeProducts} active product(s) belong to this category.`,
        });
      }
    }

    category.is_active = !category.is_active;
    await category.save();

    const status = category.is_active ? 'activated' : 'deactivated';
    res.json({ message: `Category ${status} successfully`, category });
  } catch (error) {
    next(error);
  }
};

module.exports = { getCategories, createCategory, getCategory, updateCategory, toggleStatus };
