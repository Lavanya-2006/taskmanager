const mongoose = require('mongoose');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const { verifyAuthToken } = require('../utils/authToken');

const AUTH_COOKIE_NAME = 'taskflow_token';

async function authenticate(req, res, next) {
  const token = req.cookies[AUTH_COOKIE_NAME];
  if (!token) {
    throw new ApiError(401, 'Authentication is required.');
  }

  let payload;
  try {
    payload = verifyAuthToken(token);
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      throw new ApiError(401, 'Authentication is invalid or expired.');
    }
    throw error;
  }

  if (!mongoose.isValidObjectId(payload.sub)) {
    throw new ApiError(401, 'Authentication is invalid or expired.');
  }

  const user = await User.findById(payload.sub);
  if (!user) {
    throw new ApiError(401, 'Authentication is invalid or expired.');
  }

  req.user = user;
  next();
}

module.exports = {
  AUTH_COOKIE_NAME,
  authenticate,
};
