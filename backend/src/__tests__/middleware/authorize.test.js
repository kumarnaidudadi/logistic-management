/**
 * Tests: middleware/authorize.js
 * Verifies role-based access control middleware logic.
 */

const authorize = require('../../middleware/authorize');

const mockRes = () => {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
};

describe('Middleware: authorize', () => {
  it('should call next() when req.user.roleName is in the allowed roles list', () => {
    const middleware = authorize(['Admin', 'Operations']);
    const req = { user: { roleName: 'Admin' } };
    const res = mockRes();
    const next = jest.fn();

    middleware(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(res.status).not.toHaveBeenCalled();
  });

  it('should return 403 when req.user.roleName is NOT in the allowed roles list', () => {
    const middleware = authorize(['Admin', 'Operations']);
    const req = { user: { roleName: 'Sales' } };
    const res = mockRes();
    const next = jest.fn();

    middleware(req, res, next);

    expect(res.status).toHaveBeenCalledWith(403);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ error: expect.stringContaining('Access denied') })
    );
    expect(next).not.toHaveBeenCalled();
  });

  it('should return 401 when req.user is undefined', () => {
    const middleware = authorize(['Admin']);
    const req = {};
    const res = mockRes();
    const next = jest.fn();

    middleware(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ error: 'Not authenticated' })
    );
    expect(next).not.toHaveBeenCalled();
  });

  it('should work correctly with multiple allowed roles in the array', () => {
    const middleware = authorize(['Admin', 'Finance', 'Management']);
    const req = { user: { roleName: 'Finance' } };
    const res = mockRes();
    const next = jest.fn();

    middleware(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
  });

  it('should be case-sensitive for role names', () => {
    const middleware = authorize(['Admin']);
    // lowercase admin should be denied
    const req = { user: { roleName: 'admin' } };
    const res = mockRes();
    const next = jest.fn();

    middleware(req, res, next);

    expect(res.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });
});
