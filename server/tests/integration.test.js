import { beforeAll, afterAll, describe, expect, it } from 'vitest';
import crypto from 'node:crypto';
import request from 'supertest';
import mongoose from 'mongoose';

const uri = process.env.TEST_MONGODB_URI;
const safeTestUri = uri && /\/careerpilot_test(?:\?|$)/.test(uri);
if (safeTestUri) {
  process.env.MONGODB_URI = uri;
  process.env.JWT_ACCESS_SECRET ||= 'test-access-secret-that-is-long-enough-12345';
  process.env.JWT_REFRESH_SECRET ||= 'test-refresh-secret-that-is-long-enough-12345';
  process.env.CLIENT_URL ||= 'http://localhost:5173';
  process.env.NODE_ENV = 'test';
}

describe.skipIf(!safeTestUri)('Atlas API integration', () => {
  let app, User, Application, Interview, RefreshSession;
  let first, second, firstToken, secondToken, applicationId, interviewId;
  const firstEmail = `careerpilot-test-first-${crypto.randomUUID()}@example.com`;
  const secondEmail = `careerpilot-test-second-${crypto.randomUUID()}@example.com`;
  const origin = 'http://localhost:5173';
  const password = 'SecurePassword123';

  beforeAll(async () => {
    ({ app } = await import('../src/app.js'));
    ({ User } = await import('../src/models/User.js'));
    ({ Application } = await import('../src/models/Application.js'));
    ({ Interview } = await import('../src/models/Interview.js'));
    ({ RefreshSession } = await import('../src/models/RefreshSession.js'));
    await mongoose.connect(uri);
    first = request.agent(app); second = request.agent(app);
  });
  afterAll(async () => {
    const users = await User.find({ email: { $in: [firstEmail, secondEmail] } }).select('_id');
    const ids = users.map(user => user._id);
    await Interview.deleteMany({ user: { $in: ids } });
    await Application.deleteMany({ user: { $in: ids } });
    await RefreshSession.deleteMany({ user: { $in: ids } });
    await User.deleteMany({ _id: { $in: ids } });
    await mongoose.disconnect();
  });

  it('registers, protects routes, and rejects invalid login', async () => {
    const one = await first.post('/api/v1/auth/register').send({ name: 'First Tester', email: firstEmail, password });
    expect(one.status).toBe(201);
    expect(one.body.data.accessToken).toBeTruthy();
    firstToken = one.body.data.accessToken;
    const two = await second.post('/api/v1/auth/register').send({ name: 'Second Tester', email: secondEmail, password });
    expect(two.status).toBe(201);
    secondToken = two.body.data.accessToken;
    expect((await request(app).get('/api/v1/applications')).status).toBe(401);
    expect((await request(app).post('/api/v1/auth/login').send({ email: one.body.data.user.email, password: 'wrong' })).status).toBe(401);
    const login = await request(app).post('/api/v1/auth/login').send({ email: one.body.data.user.email, password });
    expect(login.status).toBe(200);
  });

  it('creates, edits, searches, and enforces application ownership', async () => {
    const created = await first.post('/api/v1/applications').set('Authorization', `Bearer ${firstToken}`).send({ company: 'Acme', title: 'Engineer', status: 'Applied', appliedDate: '2026-01-15' });
    expect(created.status).toBe(201);
    applicationId = created.body.data._id;
    expect((await second.get(`/api/v1/applications/${applicationId}`).set('Authorization', `Bearer ${secondToken}`)).status).toBe(404);
    expect((await second.patch(`/api/v1/applications/${applicationId}`).set('Authorization', `Bearer ${secondToken}`).send({ status: 'Offered' })).status).toBe(404);
    expect((await second.delete(`/api/v1/applications/${applicationId}`).set('Authorization', `Bearer ${secondToken}`)).status).toBe(404);
    expect((await first.post('/api/v1/applications').set('Authorization', `Bearer ${firstToken}`).send({ company: '', title: '' })).status).toBe(400);
    const edited = await first.patch(`/api/v1/applications/${applicationId}`).set('Authorization', `Bearer ${firstToken}`).send({ status: 'Interview' });
    expect(edited.body.data.status).toBe('Interview');
    const listed = await first.get('/api/v1/applications?search=Acme&status=Interview').set('Authorization', `Bearer ${firstToken}`);
    expect(listed.body.data.pagination.total).toBe(1);
    expect((await second.get('/api/v1/applications').set('Authorization', `Bearer ${secondToken}`)).body.data.pagination.total).toBe(0);
  });

  it('manages interviews and calculates dashboard analytics', async () => {
    const created = await first.post('/api/v1/interviews').set('Authorization', `Bearer ${firstToken}`).send({ application: applicationId, scheduledAt: '2027-01-15T15:00:00.000Z', round: 'Technical', type: 'Video' });
    expect(created.status).toBe(201);
    interviewId = created.body.data._id;
    expect(created.body.data.company).toBe('Acme');
    expect((await second.get(`/api/v1/interviews/${interviewId}`).set('Authorization', `Bearer ${secondToken}`)).status).toBe(404);
    expect((await second.post('/api/v1/interviews').set('Authorization', `Bearer ${secondToken}`).send({ application: applicationId, scheduledAt: '2027-01-15T15:00:00.000Z' })).status).toBe(404);
    const overview = await first.get('/api/v1/analytics/overview').set('Authorization', `Bearer ${firstToken}`);
    expect(overview.body.data.total).toBe(1);
    expect(overview.body.data.byStatus.Interview).toBe(1);
    expect(overview.body.data.interviewCount).toBe(1);
    expect(overview.body.data.monthlyTrend[0].month).toBe('2026-01');
    expect((await first.patch(`/api/v1/interviews/${interviewId}`).set('Authorization', `Bearer ${firstToken}`).send({ outcome: 'Completed' })).body.data.outcome).toBe('Completed');
    expect((await first.delete(`/api/v1/interviews/${interviewId}`).set('Authorization', `Bearer ${firstToken}`)).status).toBe(204);
    expect((await first.delete(`/api/v1/applications/${applicationId}`).set('Authorization', `Bearer ${firstToken}`)).status).toBe(204);
    expect((await first.get('/api/v1/analytics/overview').set('Authorization', `Bearer ${firstToken}`)).body.data.total).toBe(0);
  });

  it('refreshes and logs out with same-origin checks', async () => {
    expect((await first.post('/api/v1/auth/refresh')).status).toBe(403);
    const refreshed = await first.post('/api/v1/auth/refresh').set('Origin', origin);
    expect(refreshed.status).toBe(200);
    expect(refreshed.body.data.accessToken).toBeTruthy();
    expect((await first.post('/api/v1/auth/logout').set('Origin', origin)).status).toBe(200);
    expect((await first.post('/api/v1/auth/refresh').set('Origin', origin)).status).toBe(401);
  });
});
