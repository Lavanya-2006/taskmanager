jest.mock('../src/config/database', () => ({
  connectDatabase: jest.fn(),
}));

const originalEnvironment = {
  AUTH_COOKIE_SAME_SITE: process.env.AUTH_COOKIE_SAME_SITE,
  FRONTEND_ORIGINS: process.env.FRONTEND_ORIGINS,
  JWT_SECRET: process.env.JWT_SECRET,
  MONGODB_URI: process.env.MONGODB_URI,
  NODE_ENV: process.env.NODE_ENV,
  VERCEL: process.env.VERCEL,
};

process.env.AUTH_COOKIE_SAME_SITE = 'lax';
process.env.FRONTEND_ORIGINS = 'http://localhost:5173';
process.env.JWT_SECRET = 'test-secret-with-more-than-thirty-two-bytes';
process.env.MONGODB_URI = 'mongodb://127.0.0.1/taskflow-test';
process.env.NODE_ENV = 'test';
process.env.VERCEL = '1';

const request = require('supertest');
const app = require('../src/app');
const { connectDatabase } = require('../src/config/database');

afterAll(() => {
  for (const [key, value] of Object.entries(originalEnvironment)) {
    if (value === undefined) {
      delete process.env[key];
    } else {
      process.env[key] = value;
    }
  }
});

test('reuses one MongoDB connection for concurrent Vercel API requests', async () => {
  connectDatabase.mockResolvedValue();

  const responses = await Promise.all([
    request(app).get('/api/tasks'),
    request(app).get('/api/tasks'),
  ]);

  expect(connectDatabase).toHaveBeenCalledTimes(1);
  expect(responses.map((response) => response.status)).toEqual([401, 401]);
});
