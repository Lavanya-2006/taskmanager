async function startServer() {
  let config;
  try {
    config = require('./config/env');
  } catch (error) {
    console.error(JSON.stringify({
      level: 'error',
      event: 'config.invalid',
      message: error.message,
    }));
    process.exitCode = 1;
    return;
  }

  const app = require('./app');
  const { connectDatabase, disconnectDatabase } = require('./config/database');
  try {
    await connectDatabase(config.mongodbUri);
  } catch (error) {
    console.error(JSON.stringify({
      level: 'error',
      event: 'mongodb.connect_failed',
      error: error.name,
      code: typeof error.code === 'number' ? error.code : undefined,
      codeName: typeof error.codeName === 'string' ? error.codeName : undefined,
      message: 'Verify MONGODB_URI, database credentials, and Atlas network access.',
    }));
    process.exitCode = 1;
    return;
  }

  const server = app.listen(config.port, () => {
    console.info(JSON.stringify({
      level: 'info',
      event: 'api.listening',
      port: config.port,
      environment: config.environment,
    }));
  });

  let isShuttingDown = false;
  const shutdown = (signal) => {
    if (isShuttingDown) {
      return;
    }
    isShuttingDown = true;

    console.info(JSON.stringify({
      level: 'info',
      event: 'api.shutdown_started',
      signal,
    }));

    server.close(async (error) => {
      if (error) {
        console.error(JSON.stringify({
          level: 'error',
          event: 'api.shutdown_failed',
          error: error.name,
        }));
        process.exitCode = 1;
      }

      try {
        await disconnectDatabase();
      } catch (disconnectError) {
        console.error(JSON.stringify({
          level: 'error',
          event: 'mongodb.disconnect_failed',
          error: disconnectError.name,
        }));
        process.exitCode = 1;
      }
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

startServer();
