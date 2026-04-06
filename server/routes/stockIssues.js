const express = require('express');
const router  = express.Router();

const { getStockIssues, createStockIssue, getStockIssue, updateStockIssue, confirmStockIssue } = require('../controllers/stockIssueController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.get('/',  getStockIssues);
router.post('/', createStockIssue);
router.get('/:id',  getStockIssue);
router.put('/:id',  updateStockIssue);
router.patch('/:id/confirm', confirmStockIssue);

module.exports = router;
