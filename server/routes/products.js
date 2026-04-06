const express = require('express');
const router  = express.Router();

const {
  getProducts, createProduct, getProduct, updateProduct,
  toggleStatus, addStock, deductStock, getHistory,
  bulkAdd, bulkDeduct,
} = require('../controllers/productController');

const { protect } = require('../middleware/auth');
const upload      = require('../middleware/upload');

// All product routes are protected
router.use(protect);

// ── Static routes MUST come before /:id ──────────────────────
// If bulk-add/bulk-deduct came after /:id, Express would treat
// the word "bulk-add" as a product ID → 404.
router.post('/bulk-add',    bulkAdd);
router.post('/bulk-deduct', bulkDeduct);

// ── Collection routes ─────────────────────────────────────────
router.get('/',  getProducts);

// upload.single('image') handles multipart/form-data for image upload
router.post('/', upload.single('image'), createProduct);

// ── Single-resource routes ────────────────────────────────────
router.get('/:id',    getProduct);
router.put('/:id',    upload.single('image'), updateProduct);

router.patch('/:id/toggle-status', toggleStatus);
router.post('/:id/add-stock',      addStock);
router.post('/:id/deduct-stock',   deductStock);
router.get('/:id/history',         getHistory);

module.exports = router;
