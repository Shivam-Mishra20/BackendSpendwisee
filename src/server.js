// src/server.js
require('dotenv').config();

const app       = require('./app');
const connectDB = require('./config/database');

const PORT = process.env.PORT || 5000;

(async () => {
  await connectDB();

  const server = app.listen(PORT, () => {
    console.log('');
    console.log('🚀  SpendWise API running');
    console.log(`    Port  : ${PORT}`);
    console.log(`    Env   : ${process.env.NODE_ENV || 'development'}`);
    console.log(`    Health: http://localhost:${PORT}/health`);
    console.log('');
  });

  const shutdown = (sig) => {
    console.log(`\n${sig} — shutting down gracefully...`);
    server.close(() => { console.log('✅  HTTP server closed'); process.exit(0); });
    setTimeout(() => process.exit(1), 10_000);
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT',  () => shutdown('SIGINT'));
  process.on('unhandledRejection', (r) => { console.error('Unhandled rejection:', r); shutdown('unhandledRejection'); });
})();
