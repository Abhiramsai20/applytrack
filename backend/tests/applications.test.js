import { describe, it, expect, beforeAll, afterEach, vi } from 'vitest';
import request from 'supertest';
import app from '../app';
import User from '../models/User';
import Application from '../models/Application';
import applicationService from '../services/applicationService';
import generateToken from '../utils/generateToken';

describe('Phase 4 Application APIs (Validation, Auth, Ownership & Logic)', () => {
  const userId = '65f1a2b3c4d5e6f7a8b9c0d1';
  const otherUserId = '65f1a2b3c4d5e6f7a8b9c0d2';
  const validAppId = '65f1a2b3c4d5e6f7a8b9c0e1';
  let token;

  beforeAll(() => {
    process.env.JWT_SECRET = 'test_jwt_secret_for_vitest_only';
    token = generateToken(userId);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  const mockAuthenticatedUser = () => {
    vi.spyOn(User, 'findById').mockReturnValue({
      select: vi.fn().mockResolvedValue({
        _id: userId,
        name: 'Abhiram',
        email: 'abhiram@example.com',
      }),
    });
  };

  it('rejects unauthenticated access to /api/applications and /api/applications/stats (401)', async () => {
    const listRes = await request(app).get('/api/applications');
    const statsRes = await request(app).get('/api/applications/stats');

    expect(listRes.status).toBe(401);
    expect(statsRes.status).toBe(401);
  });

  it('rejects POST /api/applications when required fields or URL are invalid (400)', async () => {
    mockAuthenticatedUser();

    const res = await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${token}`)
      .send({
        companyName: '',
        jobRole: 'Backend Intern',
        jobUrl: 'not-a-valid-url',
        status: 'InvalidStatus',
      });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(Array.isArray(res.body.errors)).toBe(true);
    expect(res.body.errors.length).toBeGreaterThanOrEqual(3);
  });

  it('rejects invalid MongoDB IDs on GET/PUT/DELETE /api/applications/:id (400)', async () => {
    mockAuthenticatedUser();

    const getRes = await request(app)
      .get('/api/applications/not-a-mongo-id')
      .set('Authorization', `Bearer ${token}`);
    const putRes = await request(app)
      .put('/api/applications/not-a-mongo-id')
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'Selected' });
    const delRes = await request(app)
      .delete('/api/applications/not-a-mongo-id')
      .set('Authorization', `Bearer ${token}`);

    expect(getRes.status).toBe(400);
    expect(putRes.status).toBe(400);
    expect(delRes.status).toBe(400);
  });

  it('returns 404 when application does not exist (mocked DB lookup)', async () => {
    mockAuthenticatedUser();
    vi.spyOn(Application, 'findById').mockResolvedValue(null);

    const res = await request(app)
      .get(`/api/applications/${validAppId}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(404);
    expect(res.body.message).toBe('Application not found');
  });

  it('returns 403 when user tries to access, update, or delete another user record (mocked DB lookup)', async () => {
    mockAuthenticatedUser();
    vi.spyOn(Application, 'findById').mockResolvedValue({
      _id: validAppId,
      user: otherUserId,
    });

    const getRes = await request(app)
      .get(`/api/applications/${validAppId}`)
      .set('Authorization', `Bearer ${token}`);
    const putRes = await request(app)
      .put(`/api/applications/${validAppId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'Selected' });
    const delRes = await request(app)
      .delete(`/api/applications/${validAppId}`)
      .set('Authorization', `Bearer ${token}`);

    expect(getRes.status).toBe(403);
    expect(putRes.status).toBe(403);
    expect(delRes.status).toBe(403);
  });

  it('GET /api/applications/stats returns structured status counts and recentApplications (mocked DB)', async () => {
    mockAuthenticatedUser();
    vi.spyOn(Application, 'aggregate').mockResolvedValue([
      { _id: 'Applied', count: 3 },
      { _id: 'Interview Scheduled', count: 2 },
      { _id: 'Selected', count: 1 },
    ]);
    vi.spyOn(Application, 'find').mockReturnValue({
      sort: vi.fn().mockReturnValue({
        limit: vi.fn().mockResolvedValue([
          { _id: validAppId, companyName: 'Frigga Cloud', jobRole: 'MERN Intern' },
        ]),
      }),
    });

    const res = await request(app)
      .get('/api/applications/stats')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.total).toBe(6);
    expect(res.body.data.applied).toBe(3);
    expect(res.body.data.interviewsScheduled).toBe(2);
    expect(res.body.data.selected).toBe(1);
    expect(res.body.data.rejected).toBe(0);
    expect(res.body.data.recentApplications).toHaveLength(1);
  });

  it('createApplication strips disallowed fields like user override', async () => {
    const createSpy = vi.spyOn(Application, 'create').mockResolvedValue({
      _id: validAppId,
      user: userId,
      companyName: 'Frigga Cloud',
      jobRole: 'MERN Stack Intern',
    });

    await applicationService.createApplication(userId, {
      user: otherUserId,
      companyName: 'Frigga Cloud',
      jobRole: 'MERN Stack Intern',
      interviewDate: '',
    });

    expect(createSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        user: userId,
        companyName: 'Frigga Cloud',
        jobRole: 'MERN Stack Intern',
        interviewDate: null,
      })
    );
  });

  it('rejects invalid query filter/sort/pagination values on GET /api/applications (400)', async () => {
    mockAuthenticatedUser();

    const res = await request(app)
      .get('/api/applications?status=BogusStatus&sort=random&page=0')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.errors.length).toBeGreaterThanOrEqual(3);
  });

  it('passes search, status, jobType, sort, and pagination params to query builder', async () => {
    mockAuthenticatedUser();

    const limitMock = vi.fn().mockResolvedValue([
      { _id: validAppId, companyName: 'Frigga Cloud', jobRole: 'MERN Intern' },
    ]);
    const skipMock = vi.fn().mockReturnValue({ limit: limitMock });
    const sortMock = vi.fn().mockReturnValue({ skip: skipMock });

    const findSpy = vi.spyOn(Application, 'find').mockReturnValue({ sort: sortMock });
    vi.spyOn(Application, 'countDocuments').mockResolvedValue(1);

    const res = await request(app)
      .get('/api/applications?search=Frigga&status=Applied&jobType=Internship&sort=oldest&page=2&limit=5')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data.pagination).toEqual({
      total: 1,
      page: 2,
      limit: 5,
      totalPages: 1,
    });
    expect(findSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        user: expect.anything(),
        status: 'Applied',
        jobType: 'Internship',
        $or: expect.any(Array),
      })
    );
    expect(sortMock).toHaveBeenCalledWith({ applicationDate: 1, createdAt: 1 });
    expect(skipMock).toHaveBeenCalledWith(5);
    expect(limitMock).toHaveBeenCalledWith(5);
  });
});
