if (process.env.VERCEL) {
  require('./config/env');
}

const express = require('express');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const helmet = require('helmet');
const mongoose = require('mongoose');
const authRoutes = require('./routes/auth.routes');
const taskRoutes = require('./routes/task.routes');
const { corsOptions } = require('./config/cors');
const errorHandler = require('./middleware/errorHandler');
const notFound = require('./middleware/notFound');
const originGuard = require('./middleware/originGuard');
const requestLogger = require('./middleware/requestLogger');
const ensureDatabaseConnection = require('./middleware/ensureDatabaseConnection');

const app = express();

app.use(helmet());
app.use(cors(corsOptions));
app.use(originGuard);
app.use(requestLogger);
app.use(cookieParser());
app.use(express.json({ limit: '10kb' }));

app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    data: {
      status: 'ok',
    },
  });
});

app.get('/api/ready', ensureDatabaseConnection, (req, res) => {
  const isDatabaseConnected = mongoose.connection.readyState === 1;

  res.status(isDatabaseConnected ? 200 : 503).json({
    success: isDatabaseConnected,
    data: {
      status: isDatabaseConnected ? 'ready' : 'not_ready',
      database: isDatabaseConnected ? 'connected' : 'disconnected',
    },
  });
});

app.use(ensureDatabaseConnection);
app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);
app.use(notFound);
app.use(errorHandler);

module.exports = app;
