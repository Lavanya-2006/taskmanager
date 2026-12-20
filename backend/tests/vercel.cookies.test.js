jest.mock('../src/config/database', () => ({
  connectDatabase: jest.fn(),
}));

jest.mock('../src/services/auth.service', () => ({
  login: jest.fn(),
  register: jest.fn(),
}));

const originalEnvironment = {
  AUTH_COOKIE_SAME_SITE: process.env.AUTH_COOKIE_SAME_SITE,
  FRONTEND_ORIGINS: process.env.FRONTEND_ORIGINS,
  JWT_SECRET: process.env.JWT_SECRET,
  MONGODB_URI: process.env.MONGODB_URI,
  NODE_ENV: process.env.NODE_ENV,
  VERCEL: process.env.VERCEL,
};

process.env.AUTH_COOKIE_SAME_SITE = 'none';
process.env.FRONTEND_ORIGINS = 'https://taskflow-web.vercel.app';
process.env.JWT_SECRET = 'test-secret-with-more-than-thirty-two-bytes';
process.env.MONGODB_URI = 'mongodb://127.0.0.1/taskflow-test';
process.env.NODE_ENV = 'production';
process.env.VERCEL = '1';

const request = require('supertest');
const app = require('../src/app');
const { connectDatabase } = require('../src/config/database');
const authService = require('../src/services/auth.service');

afterAll(() => {
  for (const [key, value] of Object.entries(originalEnvironment)) {
    if (value === undefined) {
      delete process.env[key];
    } else {
      process.env[key] = value;
    }
  }
});

test('sets a Secure SameSite=None cookie for Vercel cross-origin authentication', async () => {
  connectDatabase.mockResolvedValue();
  authService.login.mockResolvedValue({
    id: '507f1f77bcf86cd799439011',
    toJSON() {
      return { id: this.id, email: 'user@example.com' };
    },
  });

  const response = await request(app)
    .post('/api/auth/login')
    .send({ email: 'user@example.com', password: 'secure-password' });

  expect(response.status).toBe(200);
  expect(response.headers['set-cookie'][0]).toContain('SameSite=None');
  expect(response.headers['set-cookie'][0]).toContain('Secure');
  expect(response.headers['set-cookie'][0]).toContain('HttpOnly');
});
