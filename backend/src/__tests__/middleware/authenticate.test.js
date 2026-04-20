/**
 * Tests: middleware/authenticate.js
 * Verifies JWT extraction, validation, and error handling.
 */

const jwt = require('jsonwebtoken');
require('dotenv').config({ path: require('path').resolve(__dirname, '../../../.env') });

const authenticate = require('../../middleware/authenticate');

const JWT_SECRET = process.env.JWT_SECRET || 'test-secret';

const mockRes = () => {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
};

describe('Middleware: authenticate', () => {
  it('should attach req.user and call next() when a valid JWT is provided', () => {
    const token = jwt.sign(
      { userId: 1, roleId: 1, roleName: 'Admin', name: 'Test', email: 'test@test.com' },
      JWT_SECRET,
      { expiresIn: '1h' }
    );
    const req = { headers: { authorization: `Bearer ${token}` } };
    const res = mockRes();
    const next = jest.fn();

    authenticate(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(req.user).toBeDefined();
    expect(req.user.userId).toBe(1);
    expect(req.user.roleName).toBe('Admin');
  });

  it('should return 401 when Authorization header is missing', () => {
    const req = { headers: {} };
    const res = mockRes();
    const next = jest.fn();

    authenticate(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ error: expect.stringContaining('token') })
    );
    expect(next).not.toHaveBeenCalled();
  });

  it('should return 401 when JWT is expired', () => {
    const token = jwt.sign(
      { userId: 1, roleName: 'Admin' },
      JWT_SECRET,
      { expiresIn: '-1s' }
    );
    const req = { headers: { authorization: `Bearer ${token}` } };
    const res = mockRes();
    const next = jest.fn();

    authenticate(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ error: expect.any(String) })
    );
    expect(next).not.toHaveBeenCalled();
  });

  it('should return 401 when JWT has wrong signature (tampered)', () => {
    const token = jwt.sign({ userId: 1, roleName: 'Admin' }, 'wrong-secret', { expiresIn: '1h' });
    const req = { headers: { authorization: `Bearer ${token}` } };
    const res = mockRes();
    const next = jest.fn();

    authenticate(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  it('should return 401 when Authorization header has no Bearer prefix', () => {
    const token = jwt.sign({ userId: 1 }, JWT_SECRET);
    const req = { headers: { authorization: token } }; // no "Bearer " prefix
    const res = mockRes();
    const next = jest.fn();

    authenticate(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });
});
