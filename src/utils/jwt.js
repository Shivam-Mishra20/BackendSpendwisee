// src/utils/jwt.js
const jwt = require('jsonwebtoken');

/** Sign a JWT — payload contains only userId (never put sensitive data in JWT) */
const generateToken = (userId) =>
  jwt.sign(
    { userId: userId.toString() },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '30d' }
  );

/** Standard auth response shape */
const authResponse = (user, token) => ({
  success: true,
  token,
  user: { _id: user._id, name: user.name, email: user.email, createdAt: user.createdAt },
});

module.exports = { generateToken, authResponse };
