/**
 * Tests: modules/audit
 * Integration tests for the Audit log API.
 */

const request = require('supertest');
const { app, getTokens } = require('../setup');

describe('Audit Module API', () => {

  describe('GET /api/audit', () => {
    it('should return 401 when no JWT', async () => {
      const res = await request(app).get('/api/audit');
      expect(res.status).toBe(401);
    });

    it('should return 403 for Operations', async () => {
      const res = await request(app)
        .get('/api/audit')
        .set('Authorization', `Bearer ${getTokens().ops}`);
      expect(res.status).toBe(403);
    });

    it('should return 403 for Sales', async () => {
      const res = await request(app)
        .get('/api/audit')
        .set('Authorization', `Bearer ${getTokens().sales}`);
      expect(res.status).toBe(403);
    });

    it('should return 200 for Admin', async () => {
      const res = await request(app)
        .get('/api/audit')
        .set('Authorization', `Bearer ${getTokens().admin}`);
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
    });

    it('should return 200 for Finance', async () => {
      const res = await request(app)
        .get('/api/audit')
        .set('Authorization', `Bearer ${getTokens().finance}`);
      expect(res.status).toBe(200);
    });

    it('should return 200 for Management', async () => {
      const res = await request(app)
        .get('/api/audit')
        .set('Authorization', `Bearer ${getTokens().management}`);
      expect(res.status).toBe(200);
    });

    it('should return only order audit entries with ?entity_type=orders', async () => {
      // First generate an order audit trail
      await request(app)
        .post('/api/orders')
        .set('Authorization', `Bearer ${getTokens().ops}`)
        .send({ order_details: 'Audit Test' });

      const res = await request(app)
        .get('/api/audit?entity_type=orders')
        .set('Authorization', `Bearer ${getTokens().admin}`);

      expect(res.status).toBe(200);
      res.body.forEach(log => {
        expect(log.entity_type).toBe('orders');
      });
    });

    it('should filter by date range with ?from=date&to=date', async () => {
      const today = new Date().toISOString().split('T')[0];
      const res = await request(app)
        .get(`/api/audit?from=${today}&to=${today}`)
        .set('Authorization', `Bearer ${getTokens().admin}`);

      expect(res.status).toBe(200);
      res.body.forEach(log => {
        const logDate = new Date(log.timestamp).toISOString().split('T')[0];
        expect(logDate).toBe(today);
      });
    });

    it('should return audit entries for that specific record with GET /api/audit/:entityType/:entityId', async () => {
      // Trigger an action
      const createRes = await request(app)
        .post('/api/locations')
        .set('Authorization', `Bearer ${getTokens().admin}`)
        .send({ location_name: `Audit Loc ${Date.now()}` });
      
      const locId = createRes.body.location_id;

      const res = await request(app)
        .get(`/api/audit/locations/${locId}`)
        .set('Authorization', `Bearer ${getTokens().admin}`);

      expect(res.status).toBe(200);
      res.body.forEach(log => {
        expect(log.entity_type).toBe('locations');
        expect(String(log.entity_id)).toBe(String(locId)); // Normalize to string for comparison
      });
    });
  });

});
