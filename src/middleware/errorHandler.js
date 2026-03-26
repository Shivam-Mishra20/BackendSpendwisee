// src/middleware/errorHandler.js
const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message    = err.message    || 'Internal Server Error';

  if (err.code === 11000) {                          // Duplicate key (e.g. email)
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    statusCode  = 409;
    message     = `An account with this ${field} already exists.`;
  }
  if (err.name === 'ValidationError') {              // Mongoose validation
    statusCode = 400;
    message    = Object.values(err.errors).map((e) => e.message).join('. ');
  }
  if (err.name === 'CastError') {                    // Bad ObjectId
    statusCode = 400;
    message    = 'Invalid ID format.';
  }
  if (err.name === 'JsonWebTokenError') { statusCode = 401; message = 'Invalid token.'; }
  if (err.name === 'TokenExpiredError') { statusCode = 401; message = 'Token expired.'; }

  console.error(`[${statusCode}] ${req.method} ${req.path} — ${message}`);

  res.status(statusCode).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};

const notFound = (req, res) =>
  res.status(404).json({ success: false, message: `Not found: ${req.method} ${req.originalUrl}` });

module.exports = { errorHandler, notFound };
