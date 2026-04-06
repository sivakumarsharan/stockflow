const jwt  = require('jsonwebtoken');
const User = require('../models/User');

// Helper: sign JWT
const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

// Helper: send token response
const sendToken = (res, user, statusCode, message) => {
  const token = signToken(user._id);
  res.status(statusCode).json({
    message,
    token,
    user: { id: user._id, name: user.name, email: user.email },
  });
};

// POST /api/auth/register
const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email and password are required.' });
    }
    if (password.length < 8) {
      return res.status(400).json({ message: 'Password must be at least 8 characters.' });
    }
    if (!/^[\p{L}\s'\-]+$/u.test(name)) {
      return res.status(400).json({ message: 'Name contains invalid characters.' });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({ message: 'Email is already registered.' });
    }

    const user = await User.create({ name, email, password });
    sendToken(res, user, 201, 'Registration successful');
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/login
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: 'The provided credentials are incorrect.' });
    }

    sendToken(res, user, 200, 'Login successful');
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/logout
// With JWT there's no server-side session to destroy.
// The client simply drops the token. We just confirm it here.
const logout = async (req, res) => {
  res.json({ message: 'Logged out successfully.' });
};

// GET /api/auth/me
const me = async (req, res) => {
  res.json({ user: req.user });
};

module.exports = { register, login, logout, me };
