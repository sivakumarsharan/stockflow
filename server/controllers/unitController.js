const Unit    = require('../models/Unit');
const Product = require('../models/Product');

// ── Helpers ──────────────────────────────────────────────────

const getPagination = (req) => {
  const page  = Math.max(1, parseInt(req.query.page) || 1);
  const limit = Math.max(1, parseInt(req.query.limit) || 10);
  const skip  = (page - 1) * limit;
  return { page, limit, skip };
};

// ── Controllers ──────────────────────────────────────────────

/**
 * GET /api/units
 * Query params: status=active|inactive|all, paginate=true|false, search=string
 */
const getUnits = async (req, res, next) => {
  try {
    const { status = 'all', search = '' } = req.query;
    const paginate = req.query.paginate !== 'false';

    const filter = { user: req.user._id };

    if (status === 'active')   filter.is_active = true;
    if (status === 'inactive') filter.is_active = false;

    if (search) {
      filter.$or = [
        { name:   { $regex: search, $options: 'i' } },
        { symbol: { $regex: search, $options: 'i' } },
      ];
    }

    // Flat list for dropdowns (active only)
    if (!paginate) {
      filter.is_active = true;
      const units = await Unit.find(filter).sort({ name: 1 });
      return res.json(units);
    }

    const { page, limit, skip } = getPagination(req);
    const [units, total] = await Promise.all([
      Unit.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Unit.countDocuments(filter),
    ]);

    res.json({
      data:          units,
      current_page:  page,
      per_page:      limit,
      total,
      last_page:     Math.ceil(total / limit),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/units
 */
const createUnit = async (req, res, next) => {
  try {
    const { name, symbol } = req.body;

    if (!name || !symbol) {
      return res.status(400).json({ message: 'Name and symbol are required.' });
    }

    // Check uniqueness per user
    const existing = await Unit.findOne({ user: req.user._id, name: name.trim() });
    if (existing) {
      return res.status(400).json({ message: `A unit named "${name}" already exists.` });
    }

    const unit = await Unit.create({ user: req.user._id, name, symbol });
    res.status(201).json({ message: 'Unit created successfully', unit });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/units/:id
 */
const getUnit = async (req, res, next) => {
  try {
    const unit = await Unit.findById(req.params.id);
    if (!unit) return res.status(404).json({ message: 'Unit not found.' });
    if (!unit.user.equals(req.user._id)) return res.status(403).json({ message: 'Access denied.' });

    res.json(unit);
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/units/:id
 */
const updateUnit = async (req, res, next) => {
  try {
    const unit = await Unit.findById(req.params.id);
    if (!unit) return res.status(404).json({ message: 'Unit not found.' });
    if (!unit.user.equals(req.user._id)) return res.status(403).json({ message: 'Access denied.' });

    const { name, symbol } = req.body;
    if (!name || !symbol) {
      return res.status(400).json({ message: 'Name and symbol are required.' });
    }

    // Check uniqueness (exclude self)
    const existing = await Unit.findOne({
      user: req.user._id,
      name: name.trim(),
      _id: { $ne: unit._id },
    });
    if (existing) {
      return res.status(400).json({ message: `A unit named "${name}" already exists.` });
    }

    unit.name   = name;
    unit.symbol = symbol;
    await unit.save();

    res.json({ message: 'Unit updated successfully', unit });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/units/:id/toggle-status
 */
const toggleStatus = async (req, res, next) => {
  try {
    const unit = await Unit.findById(req.params.id);
    if (!unit) return res.status(404).json({ message: 'Unit not found.' });
    if (!unit.user.equals(req.user._id)) return res.status(403).json({ message: 'Access denied.' });

    // Cannot deactivate if active products use it
    if (unit.is_active) {
      const activeProducts = await Product.countDocuments({
        unit:      unit._id,
        user:      req.user._id,
        is_active: true,
      });
      if (activeProducts > 0) {
        return res.status(422).json({
          message: `Cannot deactivate. ${activeProducts} active product(s) use this unit.`,
        });
      }
    }

    unit.is_active = !unit.is_active;
    await unit.save();

    const status = unit.is_active ? 'activated' : 'deactivated';
    res.json({ message: `Unit ${status} successfully`, unit });
  } catch (error) {
    next(error);
  }
};

module.exports = { getUnits, createUnit, getUnit, updateUnit, toggleStatus };
