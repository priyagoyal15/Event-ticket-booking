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

async function getAuthToken(role: 'USER' | 'ADMIN', email: string) {
  await request(app).post('/api/auth/register').send({
    name: role === 'ADMIN' ? 'Admin User' : 'Normal User',
    email,
    password: 'Password123!',
  });

  if (role === 'ADMIN') {
    await prisma.user.update({
      where: { email },
      data: { role: 'ADMIN' },
    });
  }

  const loginRes = await request(app).post('/api/auth/login').send({
    email,
    password: 'Password123!',
  });

  return loginRes.body.token as string;
}

const validEventPayload = {
  eventCode: 'EVT-2026-001',
  name: 'Coldplay Live in Delhi',
  venue: 'JLN Stadium, New Delhi',
  category: 'Music',
  dateTime: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
  ticketPrice: 2500,
  seatsAvailable: 100,
};

describe('Milestone 3: POST /api/events (Admin)', () => {
  it('allows an admin to create an event with all required fields', async () => {
    const adminToken = await getAuthToken('ADMIN', 'admin@example.com');

    const res = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(validEventPayload);

    expect(res.status).toBe(201);
    expect(res.body.event).toMatchObject({
      eventCode: 'EVT-2026-001',
      name: 'Coldplay Live in Delhi',
      venue: 'JLN Stadium, New Delhi',
      category: 'Music',
      ticketPrice: 2500,
      seatsAvailable: 100,
    });
  });

  it('rejects non-admin users with 403', async () => {
    const userToken = await getAuthToken('USER', 'user@example.com');

    const res = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${userToken}`)
      .send(validEventPayload);

    expect(res.status).toBe(403);
    expect(res.body.error).toBeDefined();
  });

  it('rejects duplicate eventCode with 409', async () => {
    const adminToken = await getAuthToken('ADMIN', 'admin@example.com');

    await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(validEventPayload);

    const res = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(validEventPayload);

    expect(res.status).toBe(409);
    expect(res.body.error).toBeDefined();
  });

  it('rejects negative ticketPrice or negative seatsAvailable with 400', async () => {
    const adminToken = await getAuthToken('ADMIN', 'admin@example.com');

    const negPriceRes = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ ...validEventPayload, eventCode: 'EVT-NEG-1', ticketPrice: -50 });

    expect(negPriceRes.status).toBe(400);
    expect(negPriceRes.body.error).toBeDefined();

    const negSeatsRes = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ ...validEventPayload, eventCode: 'EVT-NEG-2', seatsAvailable: -10 });

    expect(negSeatsRes.status).toBe(400);
    expect(negSeatsRes.body.error).toBeDefined();
  });
});