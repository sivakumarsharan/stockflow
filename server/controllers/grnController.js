const Grn                  = require('../models/Grn');
const GrnItem              = require('../models/GrnItem');
const Product              = require('../models/Product');
const InventoryTransaction = require('../models/InventoryTransaction');

const getPagination = (req) => {
  const page  = Math.max(1, parseInt(req.query.page) || 1);
  const limit = Math.max(1, parseInt(req.query.limit) || 10);
  const skip  = (page - 1) * limit;
  return { page, limit, skip };
};

// Fetch a GRN with items fully populated — avoids strictPopulate issues
const getPopulatedGrn = async (grnId) => {
  const grn = await Grn.findById(grnId).populate('received_by', 'name email').lean();
  if (!grn) return null;

  const items = await GrnItem.find({ grn: grnId })
    .populate({
      path:     'product',
      populate: [
        { path: 'unit',     select: 'name symbol' },
        { path: 'category', select: 'name' },
      ],
    })
    .lean();

  return { ...grn, items };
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
      res.status(422).json({ message: `Product "${product.name}" is inactive and cannot be added to a GRN.` });
      return null;
    }

    validated.push({
      product,
      quantity_received: parseFloat(item.quantity_received),
      notes: item.notes || '',
    });
  }

  return validated;
};

const getGrns = async (req, res, next) => {
  try {
    const { status = 'all', search = '' } = req.query;
    const { page, limit, skip } = getPagination(req);

    const filter = { received_by: req.user._id };
    if (status !== 'all') filter.status = status;
    if (search) {
      filter.$or = [
        { grn_number: { $regex: search, $options: 'i' } },
        { source:     { $regex: search, $options: 'i' } },
      ];
    }

    const [grnDocs, total] = await Promise.all([
      Grn.find(filter)
        .populate('received_by', 'name email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Grn.countDocuments(filter),
    ]);

    const grns = await Promise.all(
      grnDocs.map(async (grn) => {
        const items = await GrnItem.find({ grn: grn._id }).lean();
        return { ...grn, items };
      })
    );

    res.json({
      data:         grns,
      current_page: page,
      per_page:     limit,
      total,
      last_page:    Math.ceil(total / limit),
    });
  } catch (error) {
    next(error);
  }
};

const createGrn = async (req, res, next) => {
  try {
    const { source, received_date, notes, items } = req.body;

    if (!source || !received_date || !items || items.length === 0) {
      return res.status(400).json({ message: 'Source, received date, and at least one item are required.' });
    }

    const validatedItems = await validateItems(items, req.user._id, res);
    if (!validatedItems) return;

    const grn_number = await Grn.generateNumber();

    const grn = await Grn.create({
      grn_number,
      received_by:   req.user._id,
      source,
      received_date: new Date(received_date),
      notes:         notes || '',
      status:        'draft',
    });

    await GrnItem.insertMany(
      validatedItems.map((v) => ({
        grn:               grn._id,
        product:           v.product._id,
        quantity_received: v.quantity_received,
        notes:             v.notes,
      }))
    );

    const populated = await getPopulatedGrn(grn._id);
    res.status(201).json({ message: 'GRN created successfully', grn: populated });
  } catch (error) {
    next(error);
  }
};

const getGrn = async (req, res, next) => {
  try {
    const grn = await getPopulatedGrn(req.params.id);
    if (!grn) return res.status(404).json({ message: 'GRN not found.' });
    if (grn.received_by._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied.' });
    }
    res.json(grn);
  } catch (error) {
    next(error);
  }
};

const updateGrn = async (req, res, next) => {
  try {
    const grn = await Grn.findById(req.params.id);
    if (!grn) return res.status(404).json({ message: 'GRN not found.' });
    if (!grn.received_by.equals(req.user._id)) return res.status(403).json({ message: 'Access denied.' });
    if (grn.isConfirmed()) return res.status(422).json({ message: 'Confirmed GRN cannot be edited.' });

    const { source, received_date, notes, items } = req.body;

    if (!source || !received_date || !items || items.length === 0) {
      return res.status(400).json({ message: 'Source, received date, and at least one item are required.' });
    }

    const validatedItems = await validateItems(items, req.user._id, res);
    if (!validatedItems) return;

    grn.source        = source;
    grn.received_date = new Date(received_date);
    grn.notes         = notes || '';
    await grn.save();

    await GrnItem.deleteMany({ grn: grn._id });
    await GrnItem.insertMany(
      validatedItems.map((v) => ({
        grn:               grn._id,
        product:           v.product._id,
        quantity_received: v.quantity_received,
        notes:             v.notes,
      }))
    );

    const populated = await getPopulatedGrn(grn._id);
    res.json({ message: 'GRN updated successfully', grn: populated });
  } catch (error) {
    next(error);
  }
};

const confirmGrn = async (req, res, next) => {
  try {
    const grn = await Grn.findById(req.params.id);
    if (!grn) return res.status(404).json({ message: 'GRN not found.' });
    if (!grn.received_by.equals(req.user._id)) return res.status(403).json({ message: 'Access denied.' });
    if (grn.isConfirmed()) return res.status(422).json({ message: 'GRN is already confirmed.' });

    const items = await GrnItem.find({ grn: grn._id }).populate('product');
    if (items.length === 0) return res.status(422).json({ message: 'Cannot confirm a GRN with no items.' });

    for (const item of items) {
      const product          = await Product.findById(item.product._id);
      const previousQuantity = product.quantity;
      const newQuantity      = previousQuantity + item.quantity_received;

      product.quantity = newQuantity;
      await product.save();

      await InventoryTransaction.create({
        product:           product._id,
        type:              'addition',
        quantity:          item.quantity_received,
        previous_quantity: previousQuantity,
        new_quantity:      newQuantity,
        notes:             `GRN: ${grn.grn_number} | Source: ${grn.source}`,
        user:              req.user._id,
      });
    }

    grn.status       = 'confirmed';
    grn.confirmed_at = new Date();
    await grn.save();

    const populated = await getPopulatedGrn(grn._id);
    res.json({ message: 'GRN confirmed. Stock has been updated.', grn: populated });
  } catch (error) {
    next(error);
  }
};

module.exports = { getGrns, createGrn, getGrn, updateGrn, confirmGrn };
