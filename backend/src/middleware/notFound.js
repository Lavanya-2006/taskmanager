const ApiError = require('../utils/ApiError');

function notFound(req, res, next) {
  next(new ApiError(404, 'The requested API route was not found.'));
}

module.exports = notFound;
