// src/controllers/authController.js
const User                            = require('../models/User');
const { generateToken, authResponse } = require('../utils/jwt');

// POST /api/auth/register
const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    if (await User.findOne({ email })) {
      return res.status(409).json({ success: false, message: 'An account with this email already exists.' });
    }

    // Password hashed automatically in pre-save hook on User model
    const user  = await User.create({ name, email, password });
    const token = generateToken(user._id);

    res.status(201).json(authResponse(user, token));
  } catch (err) {
    next(err);
  }
};

// POST /api/auth/login
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // select('+password') because the field has select:false on the schema
    const user = await User.findOne({ email }).select('+password');

    // Same error for wrong email OR wrong password → prevents user enumeration
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const token = generateToken(user._id);
    res.status(200).json(authResponse(user, token));
  } catch (err) {
    next(err);
  }
};

// GET /api/auth/me  [Protected]
const getMe = (req, res) => {
  const { _id, name, email, createdAt } = req.user;
  res.status(200).json({ success: true, user: { _id, name, email, createdAt } });
};

module.exports = { register, login, getMe };
