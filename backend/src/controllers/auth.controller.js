const authService = require('../services/auth.service');
const { createAuthToken } = require('../utils/authToken');
const { AUTH_COOKIE_NAME } = require('../middleware/authenticate');

const AUTH_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  path: '/api',
  maxAge: 15 * 60 * 1000,
};

function setAuthCookie(res, user) {
  const token = createAuthToken(user.id);
  res.cookie(AUTH_COOKIE_NAME, token, AUTH_COOKIE_OPTIONS);
}

async function register(req, res) {
  const user = await authService.register(req.body);
  setAuthCookie(res, user);
  res.status(201).json({
    success: true,
    data: { user: user.toJSON() },
  });
}

async function login(req, res) {
  const user = await authService.login(req.body);
  setAuthCookie(res, user);
  res.status(200).json({
    success: true,
    data: { user: user.toJSON() },
  });
}

function logout(req, res) {
  res.clearCookie(AUTH_COOKIE_NAME, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/api',
  });
  res.status(200).json({
    success: true,
    data: { message: 'Logged out successfully.' },
  });
}

function currentUser(req, res) {
  res.status(200).json({
    success: true,
    data: { user: req.user.toJSON() },
  });
}

module.exports = {
  currentUser,
  login,
  logout,
  register,
};
