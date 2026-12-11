import { describe, it, expect, beforeAll, beforeEach } from 'vitest';
import request from 'supertest';
import app from '../src/app';
import { setupTestDB, clearDatabase } from './setup';
import { prisma } from '../src/config/prisma';

beforeAll(() => {
  setupTestDB();
});

beforeEach(async () => {
  await clearDatabase();
});

describe('Milestone 1: POST /api/auth/register', () => {
  it('registers a new user with a hashed password and defaults role to USER', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Priya Goyal',
      email: 'priya@example.com',
      password: 'Password123!',
    });

    expect(res.status).toBe(201);
    expect(res.body.user).toMatchObject({
      name: 'Priya Goyal',
      email: 'priya@example.com',
      role: 'USER',
    });
    expect(res.body.user.password).toBeUndefined();

    const dbUser = await prisma.user.findUnique({
      where: { email: 'priya@example.com' },
    });
    expect(dbUser).not.toBeNull();
    expect(dbUser?.password).not.toBe('Password123!');
  });

  it('rejects duplicate email with 409', async () => {
    const payload = {
      name: 'Priya Goyal',
      email: 'duplicate@example.com',
      password: 'Password123!',
    };

    await request(app).post('/api/auth/register').send(payload);
    const res = await request(app).post('/api/auth/register').send(payload);

    expect(res.status).toBe(409);
    expect(res.body.error).toBeDefined();
  });

  it('rejects invalid email with 400', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Priya',
      email: 'not-an-email',
      password: 'Password123!',
    });

    expect(res.status).toBe(400);
    expect(res.body.error).toBeDefined();
  });

  it('rejects weak password (< 6 chars) with 400', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Priya',
      email: 'weak@example.com',
      password: '123',
    });

    expect(res.status).toBe(400);
    expect(res.body.error).toBeDefined();
  });

  describe('Milestone 2: POST /api/auth/login & Auth/Admin Guards', () => {
  it('returns a JWT and user info on valid credentials', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Priya Goyal',
      email: 'login@example.com',
      password: 'Password123!',
    });

    const res = await request(app).post('/api/auth/login').send({
      email: 'login@example.com',
      password: 'Password123!',
    });

    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
    expect(res.body.user).toMatchObject({
      email: 'login@example.com',
      role: 'USER',
    });
    expect(res.body.user.password).toBeUndefined();
  });

  it('rejects wrong password with 401', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Priya Goyal',
      email: 'wrongpass@example.com',
      password: 'Password123!',
    });

    const res = await request(app).post('/api/auth/login').send({
      email: 'wrongpass@example.com',
      password: 'WrongPassword!',
    });

    expect(res.status).toBe(401);
    expect(res.body.error).toBeDefined();
  });

  it('rejects unknown email with 401', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'nobody@example.com',
      password: 'Password123!',
    });

    expect(res.status).toBe(401);
    expect(res.body.error).toBeDefined();
  });

  it('blocks protected routes without a valid token (401) and allows valid token (200)', async () => {
    const noTokenRes = await request(app).get('/api/auth/me');
    expect(noTokenRes.status).toBe(401);

    const badTokenRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', 'Bearer invalid.jwt.token');
    expect(badTokenRes.status).toBe(401);

    await request(app).post('/api/auth/register').send({
      name: 'Priya Goyal',
      email: 'me@example.com',
      password: 'Password123!',
    });
    const loginRes = await request(app).post('/api/auth/login').send({
      email: 'me@example.com',
      password: 'Password123!',
    });

    const validRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${loginRes.body.token}`);
    expect(validRes.status).toBe(200);
    expect(validRes.body.user.email).toBe('me@example.com');
  });

  it('blocks non-admin on admin routes (403) and allows ADMIN (200)', async () => {
    // Normal USER
    await request(app).post('/api/auth/register').send({
      name: 'Normal User',
      email: 'user@example.com',
      password: 'Password123!',
    });
    const userLogin = await request(app).post('/api/auth/login').send({
      email: 'user@example.com',
      password: 'Password123!',
    });

    const userRes = await request(app)
      .get('/api/auth/admin-check')
      .set('Authorization', `Bearer ${userLogin.body.token}`);
    expect(userRes.status).toBe(403);

    // Promote a user to ADMIN directly in DB for testing
    await request(app).post('/api/auth/register').send({
      name: 'Admin User',
      email: 'admin@example.com',
      password: 'Password123!',
    });
    await prisma.user.update({
      where: { email: 'admin@example.com' },
      data: { role: 'ADMIN' },
    });
    const adminLogin = await request(app).post('/api/auth/login').send({
      email: 'admin@example.com',
      password: 'Password123!',
    });

    const adminRes = await request(app)
      .get('/api/auth/admin-check')
      .set('Authorization', `Bearer ${adminLogin.body.token}`);
    expect(adminRes.status).toBe(200);
  });
});
});