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
});