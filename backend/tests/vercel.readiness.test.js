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
const mongoose = require('mongoose');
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

test('connects to MongoDB before reporting Vercel readiness', async () => {
  connectDatabase.mockRejectedValue(new Error('database connection failure'));
  const errorLog = jest.spyOn(console, 'error').mockImplementation(() => {});

  const unavailableResponse = await request(app).get('/api/ready');

  expect(connectDatabase).toHaveBeenCalledWith(process.env.MONGODB_URI);
  expect(unavailableResponse.status).toBe(503);
  expect(unavailableResponse.body.error.message).toBe('The database is temporarily unavailable.');

  errorLog.mockRestore();
  connectDatabase.mockImplementation(async () => {
    mongoose.connection.readyState = 1;
  });

  const readyResponse = await request(app).get('/api/ready');

  expect(connectDatabase).toHaveBeenCalledTimes(2);
  expect(readyResponse.status).toBe(200);
  expect(readyResponse.body.data).toEqual({
    status: 'ready',
    database: 'connected',
  });
});
