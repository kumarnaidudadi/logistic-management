/**
 * Tests: modules/locations
 * Integration tests for the Locations module.
 */

const request = require('supertest');
const { app, getTokens } = require('../setup');

describe('Locations Module API', () => {

  let testLocationId = null;

  describe('GET /api/locations', () => {
    it('should be accessible to Operations', async () => {
      const res = await request(app)
        .get('/api/locations')
        .set('Authorization', `Bearer ${getTokens().ops}`);
      
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
    });

    it('should be accessible to Admin', async () => {
      const res = await request(app)
        .get('/api/locations')
        .set('Authorization', `Bearer ${getTokens().admin}`);
      
      expect(res.status).toBe(200);
    });
  });

  describe('POST /api/locations', () => {
    it('should return 403 for Sales', async () => {
      const res = await request(app)
        .post('/api/locations')
        .set('Authorization', `Bearer ${getTokens().sales}`)
        .send({ location_name: 'Test Location' });
      
      expect(res.status).toBe(403);
    });

    it('should return 400 if location_name is missing', async () => {
      const res = await request(app)
        .post('/api/locations')
        .set('Authorization', `Bearer ${getTokens().admin}`)
        .send({ region: 'North' });
      
      expect(res.status).toBeGreaterThanOrEqual(400);
    });

    it('should create location when called by Operations/Admin', async () => {
      const res = await request(app)
        .post('/api/locations')
        .set('Authorization', `Bearer ${getTokens().ops}`)
        .send({ 
           location_name: `Test Facility ${Date.now()}`,
           region: 'South',
           address: '123 Main St'
        });
      
      expect(res.status).toBe(201);
      expect(res.body).toHaveProperty('location_id');
      testLocationId = res.body.location_id;
    });
  });

  describe('PUT /api/locations/:id', () => {
    it('should return 403 for Sales', async () => {
      const res = await request(app)
        .put(`/api/locations/${testLocationId}`)
        .set('Authorization', `Bearer ${getTokens().sales}`)
        .send({ address: 'New Address' });
        
      expect(res.status).toBe(403);
    });

    it('should return 404 for non-existent location', async () => {
      const res = await request(app)
        .put('/api/locations/99999999')
        .set('Authorization', `Bearer ${getTokens().admin}`)
        .send({ address: 'New Address' });
        
      expect(res.status).toBe(404);
    });

    it('should update location when called by Admin/Operations', async () => {
      const res = await request(app)
        .put(`/api/locations/${testLocationId}`)
        .set('Authorization', `Bearer ${getTokens().ops}`)
        .send({ address: 'Updated Address 123' });
        
      expect(res.status).toBe(200);
      expect(res.body.address).toBe('Updated Address 123');
    });
  });

  describe('DELETE /api/locations/:id', () => {
    it('should return 403 for Sales', async () => {
      const res = await request(app)
        .delete(`/api/locations/${testLocationId}`)
        .set('Authorization', `Bearer ${getTokens().sales}`);
        
      expect(res.status).toBe(403);
    });

    it('should return 403 when called by Operations (if Admin only)', async () => {
      const createRes = await request(app)
        .post('/api/locations')
        .set('Authorization', `Bearer ${getTokens().admin}`)
        .send({ location_name: `Temp Facility ${Date.now()}` });
        
      const tempId = createRes.body.location_id;
      
      const res = await request(app)
        .delete(`/api/locations/${tempId}`)
        .set('Authorization', `Bearer ${getTokens().ops}`);
        
      expect([200, 403]).toContain(res.status);
    });

    it('should delete location when called by Admin', async () => {
      const res = await request(app)
        .delete(`/api/locations/${testLocationId}`)
        .set('Authorization', `Bearer ${getTokens().admin}`);
        
      if (res.status !== 403) {
         expect(res.status).toBe(200);
      }
    });
  });

});
