import { describe, it, expect, beforeAll, afterEach, vi } from 'vitest';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import app from '../app';
import User from '../models/User';
import authService from '../services/authService';
import generateToken from '../utils/generateToken';

describe('Phase 3 Auth Validation, JWT, and Middleware Tests', () => {
  beforeAll(() => {
    process.env.JWT_SECRET = 'test_jwt_secret_for_vitest_only';
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('rejects registration with invalid email and short password (400)', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'A',
      email: 'not-an-email',
      password: '123',
    });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(Array.isArray(res.body.errors)).toBe(true);
    expect(res.body.errors.length).toBeGreaterThanOrEqual(2);
  });

  it('rejects login when password is missing (400)', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'student@example.com',
    });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toBe('Password is required');
  });

  it('rejects GET /api/auth/me without Authorization header (401)', async () => {
    const res = await request(app).get('/api/auth/me');

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toContain('Not authorized');
  });

  it('rejects GET /api/auth/me with invalid JWT token (401)', async () => {
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', 'Bearer invalid.jwt.token');

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toBe('Invalid authentication token');
  });

  it('generateToken signs a valid JWT containing user id', () => {
    const token = generateToken('65f1a2b3c4d5e6f7a8b9c0d1');
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    expect(decoded.id).toBe('65f1a2b3c4d5e6f7a8b9c0d1');
  });

  it('User.comparePassword validates hashed passwords accurately', async () => {
    const hashedPassword = await bcrypt.hash('Password123', 10);
    const user = new User({
      name: 'Test Student',
      email: 'student@example.com',
      password: hashedPassword,
    });

    expect(await user.comparePassword('Password123')).toBe(true);
    expect(await user.comparePassword('WrongPass')).toBe(false);
  });

  it('rejects duplicate email registration with 409 (mocked DB lookup)', async () => {
    vi.spyOn(User, 'findOne').mockResolvedValue({ _id: 'existing-id' });

    const res = await request(app).post('/api/auth/register').send({
      name: 'Abhiram',
      email: 'abhiram@example.com',
      password: 'Password123',
    });

    expect(res.status).toBe(409);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toBe('An account with this email already exists');
  });

  it('rejects login with incorrect password with 401 (mocked DB lookup)', async () => {
    const hashedPassword = await bcrypt.hash('CorrectPass123', 10);
    const mockUser = new User({
      name: 'Abhiram',
      email: 'abhiram@example.com',
      password: hashedPassword,
    });

    vi.spyOn(User, 'findOne').mockReturnValue({
      select: vi.fn().mockResolvedValue(mockUser),
    });

    await expect(
      authService.loginUser({
        email: 'abhiram@example.com',
        password: 'WrongPassword',
      })
    ).rejects.toMatchObject({
      statusCode: 401,
      message: 'Invalid email or password',
    });
  });

  it('returns 200 on GET /api/auth/me when valid token resolves to a user (mocked DB lookup)', async () => {
    const mockUser = {
      _id: '65f1a2b3c4d5e6f7a8b9c0d1',
      name: 'Abhiram',
      email: 'abhiram@example.com',
      createdAt: new Date('2026-01-01T00:00:00.000Z'),
    };

    vi.spyOn(User, 'findById').mockReturnValue({
      select: vi.fn().mockResolvedValue(mockUser),
    });

    const token = generateToken(mockUser._id);
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.email).toBe('abhiram@example.com');
    expect(res.body.data.user).not.toHaveProperty('password');
  });

  it('rejects PUT /api/auth/me password change when currentPassword is missing (400)', async () => {
    const hashedPassword = await bcrypt.hash('OldPass123', 10);
    const mockUserDoc = new User({
      _id: '65f1a2b3c4d5e6f7a8b9c0d1',
      name: 'Abhiram',
      email: 'abhiram@example.com',
      password: hashedPassword,
    });

    vi.spyOn(User, 'findById').mockReturnValue({
      select: vi.fn().mockResolvedValue(mockUserDoc),
    });

    const token = generateToken('65f1a2b3c4d5e6f7a8b9c0d1');
    const res = await request(app)
      .put('/api/auth/me')
      .set('Authorization', `Bearer ${token}`)
      .send({ newPassword: 'NewPassword123' });

    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Current password is required to set a new password');
  });
});
