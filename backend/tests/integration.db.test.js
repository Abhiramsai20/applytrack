import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import mongoose from 'mongoose';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../app';
import User from '../models/User';
import Application from '../models/Application';

describe('Phase 5 Real MongoDB Integration Tests', () => {
  let mongoServer;

 beforeAll(async () => {
  process.env.JWT_SECRET = 'integration_test_jwt_secret';

  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
}, 60000);

  afterAll(async () => {
    await mongoose.disconnect();
    if (mongoServer) {
      await mongoServer.stop();
    }
  });

  beforeEach(async () => {
    await Application.deleteMany({});
    await User.deleteMany({});
  });

  const registerAndGetToken = async (name, email, password = 'Password123') => {
    const res = await request(app).post('/api/auth/register').send({
      name,
      email,
      password,
    });
    return {
      res,
      token: res.body.data?.token,
      user: res.body.data?.user,
    };
  };

  it('persists user with hashed password, rejects duplicate email, and supports login + profile update', async () => {
    const { res: regRes, token } = await registerAndGetToken(
      'Abhiram',
      'abhiram@example.com',
      'Password123'
    );

    expect(regRes.status).toBe(201);
    expect(token).toBeTruthy();

    // Verify password is hashed in MongoDB
    const savedUser = await User.findOne({ email: 'abhiram@example.com' }).select('+password');
    expect(savedUser).not.toBeNull();
    expect(savedUser.password).not.toBe('Password123');
    expect(savedUser.password.startsWith('$2')).toBe(true);

    // Duplicate registration returns 409
    const dupRes = await request(app).post('/api/auth/register').send({
      name: 'Abhiram',
      email: 'abhiram@example.com',
      password: 'Password123',
    });
    expect(dupRes.status).toBe(409);

    // Wrong password fails with 401
    const badLogin = await request(app).post('/api/auth/login').send({
      email: 'abhiram@example.com',
      password: 'WrongPassword',
    });
    expect(badLogin.status).toBe(401);

    // Correct password succeeds
    const goodLogin = await request(app).post('/api/auth/login').send({
      email: 'abhiram@example.com',
      password: 'Password123',
    });
    expect(goodLogin.status).toBe(200);
    expect(goodLogin.body.data.token).toBeTruthy();

    // Update name and password via PUT /api/auth/me
    const updateRes = await request(app)
      .put('/api/auth/me')
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: 'Abhiram Sai',
        currentPassword: 'Password123',
        newPassword: 'NewPassword456',
      });
    expect(updateRes.status).toBe(200);
    expect(updateRes.body.data.user.name).toBe('Abhiram Sai');

    // Login works with new password
    const reloginRes = await request(app).post('/api/auth/login').send({
      email: 'abhiram@example.com',
      password: 'NewPassword456',
    });
    expect(reloginRes.status).toBe(200);
  });

  it('performs full CRUD lifecycle (create, read, update, delete) in MongoDB', async () => {
    const { token } = await registerAndGetToken('Student One', 'one@example.com');

    // Create
    const createRes = await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${token}`)
      .send({
        companyName: 'Frigga Cloud',
        jobRole: 'MERN Stack Intern',
        jobType: 'Internship',
        location: 'Remote',
        applicationDate: '2026-12-10',
        status: 'Applied',
        jobUrl: 'https://frigga.cloud/careers',
        notes: 'Submitted assignment',
      });

    expect(createRes.status).toBe(201);
    const appId = createRes.body.data.application._id;
    expect(appId).toBeTruthy();

    // Read by ID
    const getRes = await request(app)
      .get(`/api/applications/${appId}`)
      .set('Authorization', `Bearer ${token}`);
    expect(getRes.status).toBe(200);
    expect(getRes.body.data.application.companyName).toBe('Frigga Cloud');

    // Update
    const updateRes = await request(app)
      .put(`/api/applications/${appId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        status: 'Interview Scheduled',
        interviewDate: '2026-12-22',
        notes: 'Technical round scheduled',
      });
    expect(updateRes.status).toBe(200);
    expect(updateRes.body.data.application.status).toBe('Interview Scheduled');

    const dbRecord = await Application.findById(appId);
    expect(dbRecord.status).toBe('Interview Scheduled');
    expect(dbRecord.notes).toBe('Technical round scheduled');

    // Delete
    const deleteRes = await request(app)
      .delete(`/api/applications/${appId}`)
      .set('Authorization', `Bearer ${token}`);
    expect(deleteRes.status).toBe(200);

    // Confirm deleted in DB and via API
    expect(await Application.findById(appId)).toBeNull();
    const afterDeleteRes = await request(app)
      .get(`/api/applications/${appId}`)
      .set('Authorization', `Bearer ${token}`);
    expect(afterDeleteRes.status).toBe(404);
  });

  it('supports search, status/type filtering, date sorting, pagination, and accurate stats aggregation', async () => {
    const { token } = await registerAndGetToken('Student Stats', 'stats@example.com');

    const seedRecords = [
      {
        companyName: 'Frigga Cloud',
        jobRole: 'MERN Developer Intern',
        jobType: 'Internship',
        applicationDate: '2026-12-01',
        status: 'Applied',
      },
      {
        companyName: 'Acme Corp',
        jobRole: 'Frontend Engineer',
        jobType: 'Full-time',
        applicationDate: '2026-12-05',
        status: 'Interview Scheduled',
      },
      {
        companyName: 'Beta Labs',
        jobRole: 'Backend Intern',
        jobType: 'Internship',
        applicationDate: '2026-12-10',
        status: 'Selected',
      },
      {
        companyName: 'Gamma Tech',
        jobRole: 'QA Part-time',
        jobType: 'Part-time',
        applicationDate: '2026-12-12',
        status: 'Rejected',
      },
    ];

    for (const record of seedRecords) {
      const res = await request(app)
        .post('/api/applications')
        .set('Authorization', `Bearer ${token}`)
        .send(record);
      expect(res.status).toBe(201);
    }

    // Search by companyName
    const searchCompany = await request(app)
      .get('/api/applications?search=Frigga')
      .set('Authorization', `Bearer ${token}`);
    expect(searchCompany.body.data.applications).toHaveLength(1);
    expect(searchCompany.body.data.applications[0].companyName).toBe('Frigga Cloud');

    // Search by jobRole
    const searchRole = await request(app)
      .get('/api/applications?search=Backend')
      .set('Authorization', `Bearer ${token}`);
    expect(searchRole.body.data.applications).toHaveLength(1);
    expect(searchRole.body.data.applications[0].companyName).toBe('Beta Labs');

    // Filter by status & jobType
    const filtered = await request(app)
      .get('/api/applications?status=Selected&jobType=Internship')
      .set('Authorization', `Bearer ${token}`);
    expect(filtered.body.data.applications).toHaveLength(1);
    expect(filtered.body.data.applications[0].companyName).toBe('Beta Labs');

    // Sort oldest + pagination
    const page1 = await request(app)
      .get('/api/applications?sort=oldest&page=1&limit=2')
      .set('Authorization', `Bearer ${token}`);
    expect(page1.body.data.applications.map((a) => a.companyName)).toEqual([
      'Frigga Cloud',
      'Acme Corp',
    ]);
    expect(page1.body.data.pagination).toEqual({
      total: 4,
      page: 1,
      limit: 2,
      totalPages: 2,
    });

    // Stats endpoint
    const statsRes = await request(app)
      .get('/api/applications/stats')
      .set('Authorization', `Bearer ${token}`);
    expect(statsRes.status).toBe(200);
    expect(statsRes.body.data.total).toBe(4);
    expect(statsRes.body.data.applied).toBe(1);
    expect(statsRes.body.data.interviewsScheduled).toBe(1);
    expect(statsRes.body.data.selected).toBe(1);
    expect(statsRes.body.data.rejected).toBe(1);
    expect(statsRes.body.data.underReview).toBe(0);
    expect(statsRes.body.data.recentApplications[0].companyName).toBe('Gamma Tech');
  });

  it('enforces strict user data isolation across users', async () => {
    const { token: tokenA } = await registerAndGetToken('User A', 'usera@example.com');
    const { token: tokenB } = await registerAndGetToken('User B', 'userb@example.com');

    const createRes = await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        companyName: 'Private Company',
        jobRole: 'Software Intern',
        jobType: 'Internship',
        status: 'Applied',
      });
    const appId = createRes.body.data.application._id;

    // User B sees 0 applications and 0 stats
    const listB = await request(app)
      .get('/api/applications')
      .set('Authorization', `Bearer ${tokenB}`);
    expect(listB.status).toBe(200);
    expect(listB.body.data.applications).toHaveLength(0);

    const statsB = await request(app)
      .get('/api/applications/stats')
      .set('Authorization', `Bearer ${tokenB}`);
    expect(statsB.body.data.total).toBe(0);

    // User B cannot read, update, or delete User A's application
    const getB = await request(app)
      .get(`/api/applications/${appId}`)
      .set('Authorization', `Bearer ${tokenB}`);
    const putB = await request(app)
      .put(`/api/applications/${appId}`)
      .set('Authorization', `Bearer ${tokenB}`)
      .send({ status: 'Selected' });
    const delB = await request(app)
      .delete(`/api/applications/${appId}`)
      .set('Authorization', `Bearer ${tokenB}`);

    expect(getB.status).toBe(403);
    expect(putB.status).toBe(403);
    expect(delB.status).toBe(403);

    // Confirm User A's application is untouched in MongoDB
    const stillThere = await Application.findById(appId);
    expect(stillThere).not.toBeNull();
    expect(stillThere.status).toBe('Applied');
  });
});
