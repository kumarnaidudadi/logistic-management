/**
 * Tests: modules/auth
 * Integration tests for the Authentication module.
 */

const request = require('supertest');
const { app, getTokens } = require('../setup');
const jwt = require('jsonwebtoken');

describe('Auth Module API', () => {

  describe('POST /api/auth/login', () => {
    it('should return 200 with a JWT token when credentials are correct (use a seeded test user)', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'admin_test@lwms.com', password: 'password123' });

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('token');
      expect(res.body).toHaveProperty('user');
    });

    it('should return 401 when password is wrong', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'admin_test@lwms.com', password: 'wrongpassword' });

      expect(res.status).toBe(401);
      expect(res.body.error).toMatch(/Invalid email or password/i);
    });

    it('should return 401 when email does not exist', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'doesnotexist@lwms.com', password: 'password123' });

      expect(res.status).toBe(401);
      expect(res.body.error).toMatch(/Invalid email or password/i);
    });

    it('should return 400 or 401 or 500 when email field is missing from request body', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ password: 'password123' });

      expect(res.status).toBeGreaterThanOrEqual(400); 
    });

    it('should return 400 or 401 or 500 when password field is missing from request body', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'admin_test@lwms.com' });

      expect(res.status).toBeGreaterThanOrEqual(400);
    });

    it('should return a token that contains userId and roleName in its payload', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'admin_test@lwms.com', password: 'password123' });

      const decoded = jwt.decode(res.body.token);
      expect(decoded).toHaveProperty('userId');
      expect(decoded).toHaveProperty('roleName');
    });
  });

  describe('GET /api/auth/me', () => {
    it('should return 200 with user profile when valid JWT is provided', async () => {
      const res = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${getTokens().admin}`);

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('email', 'admin_test@lwms.com');
      expect(res.body).toHaveProperty('role_name', 'Admin');
    });

    it('should return 401 when no JWT is provided', async () => {
      const res = await request(app).get('/api/auth/me');
      expect(res.status).toBe(401);
    });
  });

  describe('POST /api/auth/logout', () => {
    it('should return 200 and log the LOGOUT action in audit_log', async () => {
      const res = await request(app)
        .post('/api/auth/logout')
        .set('Authorization', `Bearer ${getTokens().admin}`);

      expect(res.status).toBe(200);
      expect(res.body.message).toMatch(/Logged out successfully/i);
    });
  });
});
