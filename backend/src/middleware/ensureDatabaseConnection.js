const mongoose = require('mongoose');
const { connectDatabase } = require('../config/database');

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
    connectionPromise = connectDatabase(process.env.MONGODB_URI)
      .catch((error) => {
        connectionPromise = undefined;
        throw error;
      });
  }

  try {
    await connectionPromise;
    next();
  } catch (error) {
    next(error);
  }
}

module.exports = ensureDatabaseConnection;
