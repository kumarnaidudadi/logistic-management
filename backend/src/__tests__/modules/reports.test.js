/**
 * Tests: modules/reports
 * Integration tests for the Reports export API.
 */

const request = require('supertest');
const { app, getTokens } = require('../setup');

describe('Reports Module API', () => {

  describe('Authentication', () => {
    it('should return 401 without JWT', async () => {
      const endpoints = [
        '/api/reports/orders/excel',
        '/api/reports/orders/pdf',
        '/api/reports/finance/excel'
      ];
      
      for (const ep of endpoints) {
        const res = await request(app).get(ep);
        expect(res.status).toBe(401);
      }
    });
  });

  describe('GET /api/reports/orders/excel', () => {
    it('should return a file with appropriate Excel Content-Type', async () => {
      const res = await request(app)
        .get('/api/reports/orders/excel')
        .set('Authorization', `Bearer ${getTokens().admin}`);
        
      expect(res.status).toBe(200);
      expect(res.headers['content-type']).toMatch(/application\/(vnd\.openxmlformats-officedocument\.spreadsheetml\.sheet)/i);
      expect(res.headers['content-disposition']).toMatch(/attachment; filename=.*lwms_orders.*\.xlsx/i);
    });
  });

  describe('GET /api/reports/orders/pdf', () => {
    it('should return a file with application/pdf Content-Type', async () => {
      const res = await request(app)
        .get('/api/reports/orders/pdf')
        .set('Authorization', `Bearer ${getTokens().admin}`);
        
      expect(res.status).toBe(200);
      expect(res.headers['content-type']).toMatch(/application\/pdf/i);
      expect(res.headers['content-disposition']).toMatch(/attachment; filename=.*lwms_orders.*\.pdf/i);
    });
  });

  describe('GET /api/reports/finance/excel', () => {
    it('should return 403 for Operations role', async () => {
      const res = await request(app)
        .get('/api/reports/finance/excel')
        .set('Authorization', `Bearer ${getTokens().ops}`);
        
      expect(res.status).toBe(403);
    });

    it('should grant access to Finance role and return Excel formatting', async () => {
      const res = await request(app)
        .get('/api/reports/finance/excel')
        .set('Authorization', `Bearer ${getTokens().finance}`);
        
      expect(res.status).toBe(200);
      expect(res.headers['content-type']).toMatch(/application\/(vnd\.openxmlformats-officedocument\.spreadsheetml\.sheet)/i);
    });
  });

});
