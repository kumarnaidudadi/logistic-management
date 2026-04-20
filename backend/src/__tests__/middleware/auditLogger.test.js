/**
 * Tests: middleware/auditLogger.js
 * Verifies standard mutation requests trigger audit logging against the database.
 */

const { auditLogger } = require('../../middleware/auditLogger');
const pool = require('../../config/db');

jest.mock('../../config/db', () => ({
  query: jest.fn(),
  end: jest.fn(),
}));

const mockRes = () => {
  const res = { statusCode: 200 };
  res.json = jest.fn().mockReturnValue(res);
  return res;
};

describe('Middleware: auditLogger', () => {
  let req, res, next;

  beforeEach(() => {
    jest.clearAllMocks();
    req = {
      user: { userId: 42, name: 'Test User' },
      method: 'POST',
      params: {},
    };
    res = mockRes();
    next = jest.fn();
  });

  it('should insert an audit_log record after a successful POST request', async () => {
    req.method = 'POST';
    const middleware = auditLogger('test_entity');
    
    // Simulate Express middleware lifecycle
    middleware(req, res, next);
    
    // Simulate original res.json call from a controller
    await res.json({ id: 99 });
    
    expect(next).toHaveBeenCalledTimes(1);
    expect(pool.query).toHaveBeenCalledTimes(1);
    expect(pool.query).toHaveBeenCalledWith(
      expect.stringContaining('INSERT INTO audit_log'),
      ['test_entity', 99, 'CREATE', 42, expect.stringContaining('CREATE on test_entity by Test User')]
    );
  });

  it('should insert an audit_log record after a successful PUT request', async () => {
    req.method = 'PUT';
    req.params = { id: 99 }; // Usually ID comes from URL for PUT
    const middleware = auditLogger('test_entity');
    
    middleware(req, res, next);
    await res.json({ status: 'updated' });
    
    expect(next).toHaveBeenCalledTimes(1);
    expect(pool.query).toHaveBeenCalledTimes(1);
    expect(pool.query).toHaveBeenCalledWith(
      expect.stringContaining('INSERT INTO audit_log'),
      ['test_entity', 99, 'UPDATE', 42, expect.stringContaining('UPDATE on test_entity by Test User')]
    );
  });

  it('should insert an audit_log record after a successful DELETE request', async () => {
    req.method = 'DELETE';
    req.params = { id: 88 };
    const middleware = auditLogger('test_entity');
    
    middleware(req, res, next);
    await res.json({ success: true });
    
    expect(next).toHaveBeenCalledTimes(1);
    expect(pool.query).toHaveBeenCalledTimes(1);
    expect(pool.query).toHaveBeenCalledWith(
      expect.stringContaining('INSERT INTO audit_log'),
      ['test_entity', 88, 'DELETE', 42, expect.stringContaining('DELETE on test_entity by Test User')]
    );
  });

  it('should NOT insert an audit_log record for GET requests', async () => {
    req.method = 'GET';
    const middleware = auditLogger('test_entity');
    
    middleware(req, res, next);
    await res.json({ id: 99, data: 'test' });
    
    expect(next).toHaveBeenCalledTimes(1);
    expect(pool.query).not.toHaveBeenCalled();
  });

  it('should include the correct entity_type, action_type, and performed_by in the audit record', async () => {
    req.method = 'POST';
    const middleware = auditLogger('orders');
    
    middleware(req, res, next);
    await res.json({ order_id: 123 });
    
    expect(pool.query).toHaveBeenCalledWith(
        expect.any(String),
        ['orders', 123, 'CREATE', 42, 'CREATE on orders by Test User']
    );
  });

});
