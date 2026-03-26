// src/config/database.js
const mongoose = require('mongoose');

const connectDB = async () => {
   console.log('🔗  Connecting to MongoDB...' + process.env.MONGODB_URI);
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, {

     
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS:          45000,
    });

    
    console.log(`✅  MongoDB → ${conn.connection.host}`);

    mongoose.connection.on('disconnected', () =>
      console.warn('⚠️  MongoDB disconnected — attempting reconnect...')
    );
    mongoose.connection.on('error', (err) =>
      console.error('❌  MongoDB error:', err.message)
    );
  } catch (err) {
    console.error('❌  MongoDB connection failed:', err.message);
    process.exit(1); // Let host auto-restart
  }
};

module.exports = connectDB;
