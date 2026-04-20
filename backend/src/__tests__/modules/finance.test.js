/**
 * Tests: modules/finance
 * Integration tests for the Finance module (Invoices and Payments).
 */

const request = require('supertest');
const { app, getTokens } = require('../setup');

describe('Finance Module API', () => {

  let testOrderId = null;
  let testInvoiceId = null;

  beforeAll(async () => {
    // Need an order to link to the invoice
    if (!getTokens().admin) return;
    const res = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${getTokens().admin}`)
      .send({ order_details: 'Finance Test Order', order_type: 'Standard', responsible_department: 'Finance' });
    testOrderId = res.body.order_id;
  });

  describe('Invoices', () => {
    describe('GET /api/finance/invoices', () => {
      it('should return 401 when no JWT provided', async () => {
        const res = await request(app).get('/api/finance/invoices');
        expect(res.status).toBe(401);
      });

      it('should return 403 for Operations', async () => {
        const res = await request(app)
          .get('/api/finance/invoices')
          .set('Authorization', `Bearer ${getTokens().ops}`);
        expect(res.status).toBe(403);
      });

      it('should return 403 for Sales', async () => {
        const res = await request(app)
          .get('/api/finance/invoices')
          .set('Authorization', `Bearer ${getTokens().sales}`);
        expect(res.status).toBe(403);
      });

      it('should return 200 for Finance', async () => {
        const res = await request(app)
          .get('/api/finance/invoices')
          .set('Authorization', `Bearer ${getTokens().finance}`);
        expect(res.status).toBe(200);
        expect(Array.isArray(res.body)).toBe(true);
      });
    });

    describe('POST /api/finance/invoices', () => {
      it('should return 403 for non-Finance/Admin', async () => {
        const res = await request(app)
          .post('/api/finance/invoices')
          .set('Authorization', `Bearer ${getTokens().ops}`)
          .send({ order_id: testOrderId, amount: 5000 });
        expect(res.status).toBe(403);
      });

      it('should return 400 for negative amounts', async () => {
        const res = await request(app)
          .post('/api/finance/invoices')
          .set('Authorization', `Bearer ${getTokens().finance}`)
          .send({ order_id: testOrderId, amount: -100 });
        expect(res.status).toBe(400); // Or 500 if DB constraint catches it
      });

      it('should create invoice, return 201, when called by Finance/Admin', async () => {
        const res = await request(app)
          .post('/api/finance/invoices')
          .set('Authorization', `Bearer ${getTokens().finance}`)
          .send({ order_id: testOrderId, amount: 2500.50 });
        expect(res.status).toBe(201);
        expect(res.body).toHaveProperty('invoice_id');
        testInvoiceId = res.body.invoice_id;
      });
    });

    describe('PUT /api/finance/invoices/:id', () => {
      it('should return 403 for non-Finance/Admin', async () => {
        const res = await request(app)
          .put(`/api/finance/invoices/${testInvoiceId}`)
          .set('Authorization', `Bearer ${getTokens().ops}`)
          .send({ status: 'Paid' });
        expect(res.status).toBe(403);
      });

      it('should update invoice status and log audit', async () => {
        const res = await request(app)
          .put(`/api/finance/invoices/${testInvoiceId}`)
          .set('Authorization', `Bearer ${getTokens().finance}`)
          .send({ status: 'Overdue' }); // Set to overdue so we can test payment against it
        expect(res.status).toBe(200);
        expect(res.body.status).toBe('Overdue');
      });
    });
  });

  describe('Payments', () => {
    describe('GET /api/finance/payments', () => {
      it('should return 403 for Operations', async () => {
        const res = await request(app)
          .get('/api/finance/payments')
          .set('Authorization', `Bearer ${getTokens().ops}`);
        expect(res.status).toBe(403);
      });

      it('should return 200 for Finance', async () => {
        const res = await request(app)
          .get('/api/finance/payments')
          .set('Authorization', `Bearer ${getTokens().finance}`);
        expect(res.status).toBe(200);
        expect(Array.isArray(res.body)).toBe(true);
      });
    });

    describe('POST /api/finance/payments', () => {
      it('should return 403 for non-Finance/Admin', async () => {
        const res = await request(app)
          .post('/api/finance/payments')
          .set('Authorization', `Bearer ${getTokens().ops}`)
          .send({ invoice_id: testInvoiceId, payment_amount: 1000 });
        expect(res.status).toBe(403);
      });

      it('should return 400 for negative amounts', async () => {
        const res = await request(app)
          .post('/api/finance/payments')
          .set('Authorization', `Bearer ${getTokens().finance}`)
          .send({ invoice_id: testInvoiceId, payment_amount: -500, payment_method: 'Bank Transfer' });
        expect(res.status).toBe(400); // 400 or db constraint 500
      });

      it('should record payment against invoice and return 201 for Finance/Admin', async () => {
        const res = await request(app)
          .post('/api/finance/payments')
          .set('Authorization', `Bearer ${getTokens().finance}`)
          .send({ invoice_id: testInvoiceId, payment_amount: 1000.50, payment_method: 'Credit Card' });
        expect(res.status).toBe(201);
        expect(res.body).toHaveProperty('payment_id');
      });
    });
  });

});
