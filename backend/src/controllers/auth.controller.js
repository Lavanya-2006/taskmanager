const authService = require('../services/auth.service');
const { createAuthToken } = require('../utils/authToken');
const { AUTH_COOKIE_NAME } = require('../middleware/authenticate');

const AUTH_COOKIE_SAME_SITE = process.env.AUTH_COOKIE_SAME_SITE || 'lax';
const AUTH_COOKIE_SECURE = process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL);

if (!['strict', 'lax', 'none'].includes(AUTH_COOKIE_SAME_SITE)) {
  throw new Error('AUTH_COOKIE_SAME_SITE must be strict, lax, or none.');
}

if (AUTH_COOKIE_SAME_SITE === 'none' && !AUTH_COOKIE_SECURE) {
  throw new Error('AUTH_COOKIE_SAME_SITE=none requires production Secure cookies.');
}

const AUTH_COOKIE_ATTRIBUTES = {
  httpOnly: true,
  secure: AUTH_COOKIE_SECURE,
  sameSite: AUTH_COOKIE_SAME_SITE,
  path: '/api',
};

function setAuthCookie(res, user) {
  const token = createAuthToken(user.id);
  res.cookie(AUTH_COOKIE_NAME, token, {
    ...AUTH_COOKIE_ATTRIBUTES,
    maxAge: 15 * 60 * 1000,
  });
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
    ...AUTH_COOKIE_ATTRIBUTES,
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
