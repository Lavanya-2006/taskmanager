const path = require('path');
const dotenv = require('dotenv');

dotenv.config({
  path: path.resolve(__dirname, '../../.env'),
});

const mongodbUri = process.env.MONGODB_URI;
if (!mongodbUri) {
  throw new Error('MONGODB_URI is required. Configure it in the backend .env file.');
}

if (!/^mongodb(\+srv)?:\/\//.test(mongodbUri) || mongodbUri.includes('<') || mongodbUri.includes('>')) {
  throw new Error('MONGODB_URI must be a MongoDB URI with all placeholders replaced.');
}

const port = Number(process.env.PORT || 5000);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('PORT must be an integer between 1 and 65535.');
}

const jwtSecret = process.env.JWT_SECRET;
if (
  !jwtSecret
  || Buffer.byteLength(jwtSecret, 'utf8') < 32
  || jwtSecret.toLowerCase().startsWith('replace-with-')
) {
  throw new Error('JWT_SECRET is required and must be at least 32 bytes.');
}

if (process.env.VERCEL && !process.env.FRONTEND_ORIGINS) {
  throw new Error('FRONTEND_ORIGINS is required for Vercel deployments.');
}

const frontendOrigins = (process.env.FRONTEND_ORIGINS || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

module.exports = {
  environment: process.env.NODE_ENV || 'development',
  frontendOrigins,
  jwtSecret,
  mongodbUri,
  port,
};
