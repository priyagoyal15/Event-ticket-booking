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

async function getUserToken(email = 'user@example.com') {
  await request(app).post('/api/auth/register').send({
    name: 'Test User',
    email,
    password: 'Password123!',
  });

  const loginRes = await request(app).post('/api/auth/login').send({
    email,
    password: 'Password123!',
  });

  return loginRes.body.token as string;
}

async function seedEvent(overrides?: {
  eventCode?: string;
  dateTime?: Date;
  ticketPrice?: number;
  seatsAvailable?: number;
}) {
  return prisma.event.create({
    data: {
      eventCode: overrides?.eventCode ?? 'EVT-BOOK-001',
      name: 'Coldplay Live in Delhi',
      venue: 'JLN Stadium, New Delhi',
      category: 'Music',
      dateTime:
        overrides?.dateTime ??
        new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      ticketPrice: overrides?.ticketPrice ?? 2500,
      seatsAvailable: overrides?.seatsAvailable ?? 10,
    },
  });
}

describe('Milestone 7: POST /api/bookings (User)', () => {
  it('allows an authenticated user to book tickets and decrements seatsAvailable', async () => {
    const token = await getUserToken();
    const event = await seedEvent({ ticketPrice: 2500, seatsAvailable: 10 });

    const res = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${token}`)
      .send({ eventId: event.id, seats: 3 });

    expect(res.status).toBe(201);
    expect(res.body.booking).toMatchObject({
      eventId: event.id,
      tickets: 3,
      totalPrice: 7500,
    });

    const updatedEvent = await prisma.event.findUnique({
      where: { id: event.id },
    });
    expect(updatedEvent?.seatsAvailable).toBe(7);
  });

  it('rejects unauthenticated requests with 401', async () => {
    const event = await seedEvent();

    const res = await request(app)
      .post('/api/bookings')
      .send({ eventId: event.id, seats: 2 });

    expect(res.status).toBe(401);
    expect(res.body.error).toBeDefined();
  });

  it('rejects booking more seats than available with 400', async () => {
    const token = await getUserToken();
    const event = await seedEvent({ seatsAvailable: 2 });

    const res = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${token}`)
      .send({ eventId: event.id, seats: 5 });

    expect(res.status).toBe(400);
    expect(res.body.error).toBeDefined();
  });

  it('rejects booking for a past event with 400', async () => {
    const token = await getUserToken();
    const pastEvent = await seedEvent({
      eventCode: 'EVT-PAST-BOOK',
      dateTime: new Date(Date.now() - 24 * 60 * 60 * 1000),
    });

    const res = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${token}`)
      .send({ eventId: pastEvent.id, seats: 1 });

    expect(res.status).toBe(400);
    expect(res.body.error).toBeDefined();
  });

  it('rejects 0, negative, or decimal seat values with 400', async () => {
    const token = await getUserToken();
    const event = await seedEvent();

    for (const invalidSeats of [0, -2, 1.5]) {
      const res = await request(app)
        .post('/api/bookings')
        .set('Authorization', `Bearer ${token}`)
        .send({ eventId: event.id, seats: invalidSeats });

      expect(res.status).toBe(400);
      expect(res.body.error).toBeDefined();
    }
  });

  it('returns 404 for an unknown eventId', async () => {
    const token = await getUserToken();

    const res = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${token}`)
      .send({ eventId: 999999, seats: 2 });

    expect(res.status).toBe(404);
    expect(res.body.error).toBeDefined();
  });
});