const jwt = require('jsonwebtoken');

const TOKEN_ISSUER = 'taskflow-api';
const TOKEN_AUDIENCE = 'taskflow-web';
const TOKEN_LIFETIME = '15m';

function createAuthToken(userId) {
  return jwt.sign(
    { sub: userId },
    process.env.JWT_SECRET,
    {
      audience: TOKEN_AUDIENCE,
      expiresIn: TOKEN_LIFETIME,
      issuer: TOKEN_ISSUER,
    },
  );
}

function verifyAuthToken(token) {
  return jwt.verify(token, process.env.JWT_SECRET, {
    audience: TOKEN_AUDIENCE,
    issuer: TOKEN_ISSUER,
  });
}

module.exports = {
  createAuthToken,
  verifyAuthToken,
};
