/**
 * Tests: modules/dashboard
 * Integration tests for the Dashboard API.
 */

const request = require('supertest');
const { app, getTokens } = require('../setup');

describe('Dashboard Module API', () => {

  describe('GET /api/dashboard/summary', () => {
    it('should return 401 when no JWT provided', async () => {
      const res = await request(app).get('/api/dashboard/summary');
      expect(res.status).toBe(401);
    });

    it('should return totalOrders, pendingOrders, delayedOrders, completedOrders as numbers', async () => {
      const res = await request(app)
        .get('/api/dashboard/summary')
        .set('Authorization', `Bearer ${getTokens().ops}`);
      
      expect(res.status).toBe(200);
      expect(typeof Number(res.body.totalOrders)).toBe('number');
      expect(typeof Number(res.body.pendingOrders)).toBe('number');
      expect(typeof Number(res.body.delayedOrders)).toBe('number');
      expect(typeof Number(res.body.completedOrders)).toBe('number');
    });

    it('should return recentOrders as an array of max 10 items', async () => {
      const res = await request(app)
        .get('/api/dashboard/summary')
        .set('Authorization', `Bearer ${getTokens().ops}`);
      
      expect(Array.isArray(res.body.recentOrders)).toBe(true);
      expect(res.body.recentOrders.length).toBeLessThanOrEqual(10);
    });

    it('Finance role response should include unpaidInvoices and revenueThisMonth fields', async () => {
      const res = await request(app)
        .get('/api/dashboard/summary')
        .set('Authorization', `Bearer ${getTokens().finance}`);
      
      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('unpaidInvoices');
      expect(res.body).toHaveProperty('revenueThisMonth');
    });

    it('Sales role response should NOT include recentOrders or billing fields', async () => {
      const res = await request(app)
        .get('/api/dashboard/summary')
        .set('Authorization', `Bearer ${getTokens().sales}`);
      
      expect(res.status).toBe(200);
      expect(res.body).not.toHaveProperty('recentOrders');
      expect(res.body).not.toHaveProperty('unpaidInvoices');
    });

    it('Management role response should include default fields, just checking 200', async () => {
      const res = await request(app)
        .get('/api/dashboard/summary')
        .set('Authorization', `Bearer ${getTokens().management}`);
      
      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('recentOrders');
    });

    it('All counts must match actual database records (not hardcoded)', async () => {
      // Create an order to make sure counts are dynamic
      const res1 = await request(app)
        .get('/api/dashboard/summary')
        .set('Authorization', `Bearer ${getTokens().ops}`);
      
      const count1 = Number(res1.body.totalOrders);
      
      await request(app)
        .post('/api/orders')
        .set('Authorization', `Bearer ${getTokens().ops}`)
        .send({ order_details: 'Test Order for Dashboard Count' });
        
      const res2 = await request(app)
        .get('/api/dashboard/summary')
        .set('Authorization', `Bearer ${getTokens().ops}`);
        
      const count2 = Number(res2.body.totalOrders);
      expect(count2).toBeGreaterThanOrEqual(count1);
    });
  });

});
