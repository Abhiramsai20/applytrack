import { describe, it, expect, vi } from 'vitest';
import { errorHandler } from '../middleware/errorMiddleware';

const createMockRes = () => {
  const res = {};
  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  return res;
};

describe('Centralized Error Middleware', () => {
  it('handles Mongoose CastError with 400 status', () => {
    const err = { name: 'CastError', path: '_id', message: 'Cast to ObjectId failed' };
    const res = createMockRes();

    errorHandler(err, {}, res, vi.fn());

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: 'Invalid _id ID format',
    });
  });

  it('handles Mongoose ValidationError with 400 and field list', () => {
    const err = {
      name: 'ValidationError',
      errors: {
        companyName: { path: 'companyName', message: 'Company name is required' },
      },
    };
    const res = createMockRes();

    errorHandler(err, {}, res, vi.fn());

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: 'Validation failed',
      errors: [{ field: 'companyName', message: 'Company name is required' }],
    });
  });

  it('handles MongoDB duplicate key error (11000) with 409 Conflict', () => {
    const err = { code: 11000, keyPattern: { email: 1 } };
    const res = createMockRes();

    errorHandler(err, {}, res, vi.fn());

    expect(res.status).toHaveBeenCalledWith(409);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: 'Email already exists',
    });
  });

  it('hides internal 500 error details in production mode', () => {
    const originalEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = 'production';

    const err = new Error('Sensitive database internals');
    const res = createMockRes();

    errorHandler(err, {}, res, vi.fn());

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: 'Internal server error',
    });

    process.env.NODE_ENV = originalEnv;
  });
});
