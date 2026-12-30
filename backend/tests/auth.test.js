import { after, before, beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import mongoose from 'mongoose';
import app from '../src/app.js';
import { connectDB, disconnectDB } from '../src/config/db.js';
import User from '../src/models/User.js';

const TEST_MONGODB_URI =
  process.env.TEST_MONGODB_URI || 'mongodb://127.0.0.1:27017/funded-spark-test';

describe('Funded Spark Week 1 Backend API', () => {
  before(async () => {
    await connectDB(TEST_MONGODB_URI);
  });

  beforeEach(async () => {
    await User.deleteMany({});
  });

  after(async () => {
    if (mongoose.connection.readyState === 1) {
      await mongoose.connection.dropDatabase();
    }
    await disconnectDB();
  });

  it('GET /api/health returns healthy status with Helmet and CORS headers', async () => {
    const res = await request(app)
      .get('/api/health')
      .set('Origin', 'http://localhost:5173');

    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.status, 'ok');
    assert.equal(res.body.database.state, 'connected');
    assert.equal(res.headers['x-content-type-options'], 'nosniff');
    assert.equal(res.headers['access-control-allow-origin'], 'http://localhost:5173');
  });

  it('rejects disallowed CORS origins with 403', async () => {
    const res = await request(app)
      .get('/api/health')
      .set('Origin', 'https://evil.example.com');

    assert.equal(res.status, 403);
    assert.equal(res.body.success, false);
  });

  it('POST /api/auth/register validates input and hashes password with bcrypt', async () => {
    const badRes = await request(app).post('/api/auth/register').send({
      fullName: 'A',
      email: 'not-an-email',
      password: 'short',
    });
    assert.equal(badRes.status, 400);
    assert.equal(badRes.body.success, false);

    const res = await request(app).post('/api/auth/register').send({
      fullName: 'Alex Rivera',
      email: 'Alex@FundedSpark.io',
      password: 'Password123',
      role: 'founder',
    });

    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
    assert.ok(res.body.token);
    assert.equal(res.body.user.email, 'alex@fundedspark.io');
    assert.equal(res.body.user.password, undefined);

    const storedUser = await User.findOne({ email: 'alex@fundedspark.io' }).select('+password');
    assert.ok(storedUser);
    assert.notEqual(storedUser.password, 'Password123');
    assert.ok(storedUser.password.startsWith('$2'));
  });

  it('POST /api/auth/register prevents duplicate emails with 409', async () => {
    const payload = {
      fullName: 'Sam Patel',
      email: 'sam@fundedspark.io',
      password: 'Password123',
    };

    const first = await request(app).post('/api/auth/register').send(payload);
    assert.equal(first.status, 201);

    const duplicate = await request(app).post('/api/auth/register').send(payload);
    assert.equal(duplicate.status, 409);
    assert.equal(duplicate.body.success, false);
  });

  it('POST /api/auth/login authenticates valid user and rejects invalid password', async () => {
    await request(app).post('/api/auth/register').send({
      fullName: 'Maya Chen',
      email: 'maya@fundedspark.io',
      password: 'Password123',
      role: 'investor',
    });

    const badLogin = await request(app).post('/api/auth/login').send({
      email: 'maya@fundedspark.io',
      password: 'WrongPassword1',
    });
    assert.equal(badLogin.status, 401);

    const goodLogin = await request(app).post('/api/auth/login').send({
      email: 'maya@fundedspark.io',
      password: 'Password123',
    });
    assert.equal(goodLogin.status, 200);
    assert.equal(goodLogin.body.success, true);
    assert.ok(goodLogin.body.token);
    assert.equal(goodLogin.body.user.role, 'investor');
  });

  it('GET /api/auth/me requires valid JWT Bearer token', async () => {
    const unauth = await request(app).get('/api/auth/me');
    assert.equal(unauth.status, 401);

    const reg = await request(app).post('/api/auth/register').send({
      fullName: 'Jordan Lee',
      email: 'jordan@fundedspark.io',
      password: 'Password123',
    });

    const meRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${reg.body.token}`);

    assert.equal(meRes.status, 200);
    assert.equal(meRes.body.user.email, 'jordan@fundedspark.io');
  });

  it('POST /api/auth/forgot-password and reset-password allow password recovery', async () => {
    await request(app).post('/api/auth/register').send({
      fullName: 'Priya Nair',
      email: 'priya@fundedspark.io',
      password: 'OldPassword1',
    });

    const forgotRes = await request(app)
      .post('/api/auth/forgot-password')
      .send({ email: 'priya@fundedspark.io' });

    assert.equal(forgotRes.status, 200);
    assert.ok(forgotRes.body.devResetToken);

    const resetRes = await request(app).post('/api/auth/reset-password').send({
      token: forgotRes.body.devResetToken,
      password: 'NewPassword2',
    });

    assert.equal(resetRes.status, 200);
    assert.ok(resetRes.body.token);

    const oldLogin = await request(app).post('/api/auth/login').send({
      email: 'priya@fundedspark.io',
      password: 'OldPassword1',
    });
    assert.equal(oldLogin.status, 401);

    const newLogin = await request(app).post('/api/auth/login').send({
      email: 'priya@fundedspark.io',
      password: 'NewPassword2',
    });
    assert.equal(newLogin.status, 200);
  });
});
