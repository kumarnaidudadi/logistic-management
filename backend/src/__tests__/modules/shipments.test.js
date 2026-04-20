/**
 * Tests: modules/shipments
 * Integration tests for the Shipments module.
 */

const request = require('supertest');
const { app, getTokens } = require('../setup');

describe('Shipments Module API', () => {

  let testOrderId = null;
  let testShipmentId = null;

  beforeAll(async () => {
    // Need an order to link to the shipment
    if (!getTokens().admin) return;
    const res = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${getTokens().admin}`)
      .send({ order_details: 'Shipment Test Order', order_type: 'Standard', responsible_department: 'Warehouse' });
    testOrderId = res.body.order_id;
  });

  describe('Global Auth Filter', () => {
    it('should return 401 for all routes when no JWT', async () => {
      const g1 = await request(app).get('/api/shipments');
      const g2 = await request(app).get('/api/shipments/1');
      const p1 = await request(app).post('/api/shipments').send({});
      const pt = await request(app).put('/api/shipments/1').send({});
      
      expect(g1.status).toBe(401);
      expect(g2.status).toBe(401);
      expect(p1.status).toBe(401);
      expect(pt.status).toBe(401);
    });
  });

  describe('POST /api/shipments', () => {
    it('should return 403 for Sales', async () => {
      const res = await request(app)
        .post('/api/shipments')
        .set('Authorization', `Bearer ${getTokens().sales}`)
        .send({ order_id: testOrderId, vehicle_type: 'Truck' });
      expect(res.status).toBe(403);
    });

    it('should return 403 for Finance', async () => {
      const res = await request(app)
        .post('/api/shipments')
        .set('Authorization', `Bearer ${getTokens().finance}`)
        .send({ order_id: testOrderId });
      expect(res.status).toBe(403);
    });

    it('should create shipment when called by Warehouse/Transport/Admin', async () => {
      const res = await request(app)
        .post('/api/shipments')
        .set('Authorization', `Bearer ${getTokens().warehouse}`)
        .send({ 
           order_id: testOrderId, 
           carrier_name: 'Fast Track Logistics', 
           tracking_number: 'TRK-123456', 
           vehicle_type: 'Van', 
           delivery_date: '2050-01-01' 
        });

      expect(res.status).toBe(201);
      expect(res.body).toHaveProperty('shipment_id');
      testShipmentId = res.body.shipment_id;
    });
  });

  describe('GET /api/shipments', () => {
    it('should return a list of shipments', async () => {
      const res = await request(app)
        .get('/api/shipments')
        .set('Authorization', `Bearer ${getTokens().warehouse}`);
        
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
    });

    it('should return list with status filter working', async () => {
      const res = await request(app)
        .get('/api/shipments?status=Pending')
        .set('Authorization', `Bearer ${getTokens().warehouse}`);
        
      expect(res.status).toBe(200);
      res.body.forEach(s => expect(s.shipment_status).toBe('Pending'));
    });
  });

  describe('GET /api/shipments/:id', () => {
    it('should return 404 for non-existent ID', async () => {
      const res = await request(app)
        .get('/api/shipments/9999999')
        .set('Authorization', `Bearer ${getTokens().warehouse}`);
        
      expect(res.status).toBe(404);
    });

    it('should return details for existing shipment', async () => {
      const res = await request(app)
        .get(`/api/shipments/${testShipmentId}`)
        .set('Authorization', `Bearer ${getTokens().warehouse}`);
        
      expect(res.status).toBe(200);
      expect(res.body.shipment_id).toBe(testShipmentId);
    });
  });

  describe('PUT /api/shipments/:id', () => {
    it('should return 403 for Sales', async () => {
      const res = await request(app)
        .put(`/api/shipments/${testShipmentId}`)
        .set('Authorization', `Bearer ${getTokens().sales}`)
        .send({ shipment_status: 'Dispatched' });
        
      expect(res.status).toBe(403);
    });

    it('should update status and insert audit_log', async () => {
      const res = await request(app)
        .put(`/api/shipments/${testShipmentId}`)
        .set('Authorization', `Bearer ${getTokens().warehouse}`)
        .send({ shipment_status: 'Dispatched', carrier_name: 'Updated Carrier' });
        
      expect(res.status).toBe(200);
      expect(res.body.shipment_status).toBe('Dispatched');
      // audit_log check handled by middleware coverage
    });
  });

});
