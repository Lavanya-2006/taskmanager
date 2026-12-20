const User = require('../models/User');
const ApiError = require('../utils/ApiError');

async function register({ email, password }) {
  const user = new User({
    email: email.trim().toLowerCase(),
    password,
  });

  try {
    await user.save();
  } catch (error) {
    if (error.code === 11000) {
      throw new ApiError(409, 'An account with this email already exists.');
    }
    throw error;
  }

  return user;
}

async function login({ email, password }) {
  const user = await User.findOne({ email: email.trim().toLowerCase() })
    .select('+password');

  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  return user;
}

module.exports = {
  login,
  register,
};
