const ApiError = require('../utils/ApiError');

function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    next(error);
    return;
  }

  let statusCode = error instanceof ApiError ? error.statusCode : 500;
  let publicMessage = error.message;
  if (error.name === 'ValidationError' || error.name === 'CastError') {
    statusCode = 400;
    publicMessage = 'Request validation failed.';
  } else if (error.code === 11000) {
    statusCode = 409;
    publicMessage = 'A record with the provided unique value already exists.';
  }

  const message = statusCode === 500 && process.env.NODE_ENV === 'production'
    ? 'An unexpected error occurred.'
    : publicMessage;

  if (statusCode >= 500) {
    console.error(JSON.stringify({
      level: 'error',
      event: 'http.request_failed',
      error: error.name,
    }));
  }

  const response = {
    success: false,
    error: { message },
  };
  if (error.details && statusCode < 500) {
    response.error.details = error.details;
  }

  res.status(statusCode).json(response);
}

module.exports = errorHandler;
