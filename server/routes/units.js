const express = require('express');
const router  = express.Router();

const { getUnits, createUnit, getUnit, updateUnit, toggleStatus } = require('../controllers/unitController');
const { protect } = require('../middleware/auth');

// All unit routes are protected
router.use(protect);

router.get('/',    getUnits);
router.post('/',   createUnit);
router.get('/:id', getUnit);
router.put('/:id', updateUnit);
router.patch('/:id/toggle-status', toggleStatus);

module.exports = router;
