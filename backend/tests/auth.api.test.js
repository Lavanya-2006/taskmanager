jest.mock('../src/services/auth.service', () => ({
  login: jest.fn(),
  register: jest.fn(),
}));

const request = require('supertest');
const app = require('../src/app');
const authService = require('../src/services/auth.service');
const User = require('../src/models/User');
const { createAuthToken } = require('../src/utils/authToken');
const ApiError = require('../src/utils/ApiError');

const testUser = {
  id: '507f1f77bcf86cd799439011',
  email: 'test@example.com',
  toJSON() {
    return { id: this.id, email: this.email };
  },
};

beforeEach(() => {
  authService.login.mockResolvedValue(testUser);
  authService.register.mockResolvedValue(testUser);
  jest.spyOn(User, 'findById').mockResolvedValue(testUser);
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('authentication API', () => {
  test('registers a user without returning a password and sets an HttpOnly cookie', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({ email: 'test@example.com', password: 'strong-password-123' });

    expect(response.status).toBe(201);
    expect(response.body.data.user).toEqual({ id: testUser.id, email: testUser.email });
    expect(response.body.data.user).not.toHaveProperty('password');
    expect(response.headers['set-cookie'][0]).toMatch(/HttpOnly/i);
    expect(authService.register).toHaveBeenCalledWith({
      email: 'test@example.com',
      password: 'strong-password-123',
    });
  });

  test('rejects invalid registration input before calling the service', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({ email: 'invalid-email', password: 'short' });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(authService.register).not.toHaveBeenCalled();
  });

  test('logs in and sets an HttpOnly cookie', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({ email: 'test@example.com', password: 'strong-password-123' });

    expect(response.status).toBe(200);
    expect(response.headers['set-cookie'][0]).toMatch(/HttpOnly/i);
    expect(response.body.data.user).not.toHaveProperty('password');
  });

  test('returns a consistent unauthorized response for invalid credentials', async () => {
    authService.login.mockRejectedValue(new ApiError(401, 'Invalid email or password.'));

    const response = await request(app)
      .post('/api/auth/login')
      .send({ email: 'test@example.com', password: 'incorrect-password' });

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      success: false,
      error: { message: 'Invalid email or password.' },
    });
  });

  test('protects the current-user endpoint and resolves a valid JWT cookie', async () => {
    const unauthenticated = await request(app).get('/api/auth/me');
    expect(unauthenticated.status).toBe(401);

    const token = createAuthToken(testUser.id);
    const authenticated = await request(app)
      .get('/api/auth/me')
      .set('Cookie', `taskflow_token=${token}`);

    expect(authenticated.status).toBe(200);
    expect(authenticated.body.data.user.id).toBe(testUser.id);
    expect(User.findById).toHaveBeenCalledWith(testUser.id);
  });
});
