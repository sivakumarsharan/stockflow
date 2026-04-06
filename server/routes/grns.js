const express = require('express');
const router  = express.Router();

const { getGrns, createGrn, getGrn, updateGrn, confirmGrn } = require('../controllers/grnController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.get('/',  getGrns);
router.post('/', createGrn);
router.get('/:id',  getGrn);
router.put('/:id',  updateGrn);
router.patch('/:id/confirm', confirmGrn);

module.exports = router;
