// src/middleware/auth.js
// Verifies JWT on protected routes; attaches req.userId and req.user
const jwt  = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  try {
    // ── 1. Pull Bearer token from header ─────────────────────────────────────
    const auth = req.headers.authorization;
    if (!auth || !auth.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, message: 'Access denied. No token provided.' });
    }
    const token = auth.split(' ')[1];

    // ── 2. Verify signature and expiry ────────────────────────────────────────
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      const msg = err.name === 'TokenExpiredError'
        ? 'Session expired. Please log in again.'
        : 'Invalid token. Please log in again.';
      return res.status(401).json({ success: false, message: msg });
    }

    // ── 3. Confirm user still exists ─────────────────────────────────────────
    const user = await User.findById(decoded.userId);
    if (!user) {
      return res.status(401).json({ success: false, message: 'User account not found.' });
    }

    // ── 4. Attach to request ─────────────────────────────────────────────────
    req.user   = user;
    req.userId = user._id; // ObjectId — used in all expense queries
    next();
  } catch (err) {
    console.error('protect middleware error:', err);
    res.status(500).json({ success: false, message: 'Authentication error.' });
  }
};

module.exports = { protect };
