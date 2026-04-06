const express = require('express');
const router  = express.Router();

const { getCategories, createCategory, getCategory, updateCategory, toggleStatus } = require('../controllers/categoryController');
const { protect } = require('../middleware/auth');

// All category routes are protected
router.use(protect);

router.get('/',    getCategories);
router.post('/',   createCategory);
router.get('/:id', getCategory);
router.put('/:id', updateCategory);
router.patch('/:id/toggle-status', toggleStatus);

module.exports = router;
