const mongoose = require('mongoose');

mongoose.connection.on('error', () => {
  console.error(JSON.stringify({
    level: 'error',
    event: 'mongodb.connection_error',
  }));
});

mongoose.connection.on('disconnected', () => {
  console.warn(JSON.stringify({
    level: 'warn',
    event: 'mongodb.disconnected',
  }));
});

async function connectDatabase(uri) {
  await mongoose.connect(uri, {
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 10000,
  });

  console.info(JSON.stringify({
    level: 'info',
    event: 'mongodb.connected',
  }));
}

async function disconnectDatabase() {
  await mongoose.disconnect();
}

module.exports = {
  connectDatabase,
  disconnectDatabase,
};
