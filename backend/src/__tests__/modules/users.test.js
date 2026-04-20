/**
 * Tests: modules/users
 * Integration tests for User management module.
 */

const request = require('supertest');
const { app, getTokens } = require('../setup');

describe('Users Module API', () => {

  const testUserEmail = `newuser_${Date.now()}@test.com`;
  let newUserId = null;

  describe('GET /api/users', () => {
    it('should return 401 when no JWT provided', async () => {
      const res = await request(app).get('/api/users');
      expect(res.status).toBe(401);
    });

    it('should return 403 when called with Operations JWT', async () => {
      const res = await request(app)
        .get('/api/users')
        .set('Authorization', `Bearer ${getTokens().ops}`);
      expect(res.status).toBe(403);
    });

    it('should return 403 when called with Finance JWT', async () => {
      const res = await request(app)
        .get('/api/users')
        .set('Authorization', `Bearer ${getTokens().finance}`);
      expect(res.status).toBe(403);
    });

    it('should return 200 and list of users when called with Admin JWT', async () => {
      const res = await request(app)
        .get('/api/users')
        .set('Authorization', `Bearer ${getTokens().admin}`);
      
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBeGreaterThanOrEqual(1);
    });
  });

  describe('POST /api/users', () => {
    it('should return 403 for non-Admin roles', async () => {
      const res = await request(app)
        .post('/api/users')
        .set('Authorization', `Bearer ${getTokens().ops}`)
        .send({ name: 'test', email: 'x@x.com', password: '123', role_id: 1 });
      
      expect(res.status).toBe(403);
    });

    it('should return 400 when required fields are missing', async () => {
      const res = await request(app)
        .post('/api/users')
        .set('Authorization', `Bearer ${getTokens().admin}`)
        .send({ name: 'test' }); // missing email, password, role_id
      
      expect(res.status).toBeGreaterThanOrEqual(400); 
    });

    it('should create a user and return 201 when Admin JWT is used', async () => {
      // Find a role_id first or assume 2
      const res = await request(app)
        .post('/api/users')
        .set('Authorization', `Bearer ${getTokens().admin}`)
        .send({ 
          name: 'Jest User', 
          email: testUserEmail, 
          password: 'securepassword123', 
          role_id: 2, // Operations
          phone: '1234567890'
        });

      expect(res.status).toBe(201);
      expect(res.body).toHaveProperty('user_id');
      newUserId = res.body.user_id;
    });

    it('should hash the password (response must NOT contain plain text password)', async () => {
      const res = await request(app)
        .post('/api/users')
        .set('Authorization', `Bearer ${getTokens().admin}`)
        .send({ 
          name: 'Jest User 2', 
          email: `another_${Date.now()}@test.com`, 
          password: 'securepassword123', 
          role_id: 3 
        });

      expect(res.body).not.toHaveProperty('password');
      expect(res.body).not.toHaveProperty('password_hash');
      expect(JSON.stringify(res.body)).not.toContain('securepassword123');
    });

    it('should return 400 when email is already taken', async () => {
      const res = await request(app)
        .post('/api/users')
        .set('Authorization', `Bearer ${getTokens().admin}`)
        .send({ 
          name: 'Duplicate Email', 
          email: testUserEmail, // already created in earlier test
          password: 'securepassword123', 
          role_id: 2
        });

      expect(res.status).toBeGreaterThanOrEqual(400); // 400 or 409
    });
  });

  describe('PUT /api/users/:id', () => {
    it('should return 403 for non-Admin roles', async () => {
      const res = await request(app)
        .put(`/api/users/${newUserId}`)
        .set('Authorization', `Bearer ${getTokens().ops}`)
        .send({ is_active: false });
      
      expect(res.status).toBe(403);
    });

    it('should return 404 for non-existent user ID', async () => {
      const res = await request(app)
        .put('/api/users/99999999')
        .set('Authorization', `Bearer ${getTokens().admin}`)
        .send({ name: 'Doesntexist' });
      
      expect(res.status).toBe(404);
    });

    it('should update user details when Admin JWT is used', async () => {
      const res = await request(app)
        .put(`/api/users/${newUserId}`)
        .set('Authorization', `Bearer ${getTokens().admin}`)
        .send({ name: 'Updated Jest User' });
      
      expect(res.status).toBe(200);
      expect(res.body.name).toBe('Updated Jest User');
    });
  });

});
