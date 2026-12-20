const { allowedOrigins } = require('../config/cors');
const ApiError = require('../utils/ApiError');

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

function originGuard(req, res, next) {
  const origin = req.get('origin');

  if (!SAFE_METHODS.has(req.method) && origin && !allowedOrigins.includes(origin)) {
    throw new ApiError(403, 'Request origin is not allowed.');
  }

  next();
}

module.exports = originGuard;
