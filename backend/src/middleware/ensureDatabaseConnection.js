const mongoose = require('mongoose');
const { connectDatabase } = require('../config/database');
const ApiError = require('../utils/ApiError');

let connectionPromise;

mongoose.connection.on('disconnected', () => {
  connectionPromise = undefined;
});

async function ensureDatabaseConnection(req, res, next) {
  if (!process.env.VERCEL || mongoose.connection.readyState === 1) {
    next();
    return;
  }

  if (!connectionPromise) {
    connectionPromise = connectDatabase(process.env.MONGODB_URI);
  }

  try {
    await connectionPromise;
    next();
  } catch (error) {
    connectionPromise = undefined;
    console.error(JSON.stringify({
      level: 'error',
      event: 'mongodb.connection_failed',
      error: error.name,
    }));
    next(new ApiError(503, 'The database is temporarily unavailable.'));
  }
}

module.exports = ensureDatabaseConnection;
