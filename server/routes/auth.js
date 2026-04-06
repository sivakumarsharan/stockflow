const express = require('express');
const router  = express.Router();

const { register, login, logout, me } = require('../controllers/authController');
const { protect } = require('../middleware/auth');

// Public
router.post('/register', register);
router.post('/login',    login);

// Protected
router.post('/logout', protect, logout);
router.get('/me',      protect, me);

module.exports = router;
