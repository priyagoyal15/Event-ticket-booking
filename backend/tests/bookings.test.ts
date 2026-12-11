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

  describe('Milestone 8: GET /api/bookings/my & DELETE /api/bookings/:id', () => {
  it('GET /api/bookings/my returns only the authenticated user’s bookings with event details', async () => {
    const token1 = await getUserToken('user1@example.com');
    const token2 = await getUserToken('user2@example.com');

    const event1 = await seedEvent({ eventCode: 'EVT-MY-1', seatsAvailable: 20 });
    const event2 = await seedEvent({ eventCode: 'EVT-MY-2', seatsAvailable: 20 });

    await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${token1}`)
      .send({ eventId: event1.id, seats: 2 });

    await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${token2}`)
      .send({ eventId: event2.id, seats: 3 });

    const res = await request(app)
      .get('/api/bookings/my')
      .set('Authorization', `Bearer ${token1}`);

    expect(res.status).toBe(200);
    expect(res.body.bookings).toHaveLength(1);
    expect(res.body.bookings[0]).toMatchObject({
      eventId: event1.id,
      tickets: 2,
      status: 'CONFIRMED',
    });
    expect(res.body.bookings[0].event).toMatchObject({
      eventCode: 'EVT-MY-1',
    });
  });

  it('rejects unauthenticated requests to GET /api/bookings/my and DELETE /api/bookings/:id with 401', async () => {
    const listRes = await request(app).get('/api/bookings/my');
    expect(listRes.status).toBe(401);

    const cancelRes = await request(app).delete('/api/bookings/1');
    expect(cancelRes.status).toBe(401);
  });

  it('allows a user to cancel their own booking and restores seatsAvailable', async () => {
    const token = await getUserToken('cancel@example.com');
    const event = await seedEvent({ eventCode: 'EVT-CANCEL-1', seatsAvailable: 10 });

    const booked = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${token}`)
      .send({ eventId: event.id, seats: 4 });

    const bookingId = booked.body.booking.id;

    const cancelRes = await request(app)
      .delete(`/api/bookings/${bookingId}`)
      .set('Authorization', `Bearer ${token}`);

    expect(cancelRes.status).toBe(200);
    expect(cancelRes.body.booking.status).toBe('CANCELLED');

    const updatedEvent = await prisma.event.findUnique({ where: { id: event.id } });
    expect(updatedEvent?.seatsAvailable).toBe(10);
  });

  it('rejects cancelling another user’s booking with 403', async () => {
    const ownerToken = await getUserToken('owner@example.com');
    const otherToken = await getUserToken('other@example.com');
    const event = await seedEvent({ eventCode: 'EVT-CANCEL-2', seatsAvailable: 10 });

    const booked = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ eventId: event.id, seats: 2 });

    const res = await request(app)
      .delete(`/api/bookings/${booked.body.booking.id}`)
      .set('Authorization', `Bearer ${otherToken}`);

    expect(res.status).toBe(403);
    expect(res.body.error).toBeDefined();
  });

  it('rejects cancelling an already cancelled booking with 400', async () => {
    const token = await getUserToken('doublecancel@example.com');
    const event = await seedEvent({ eventCode: 'EVT-CANCEL-3', seatsAvailable: 10 });

    const booked = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${token}`)
      .send({ eventId: event.id, seats: 2 });

    const bookingId = booked.body.booking.id;

    await request(app)
      .delete(`/api/bookings/${bookingId}`)
      .set('Authorization', `Bearer ${token}`);

    const secondCancel = await request(app)
      .delete(`/api/bookings/${bookingId}`)
      .set('Authorization', `Bearer ${token}`);

    expect(secondCancel.status).toBe(400);
    expect(secondCancel.body.error).toBeDefined();
  });

  it('returns 404 when cancelling a non-existent booking ID', async () => {
    const token = await getUserToken('missing@example.com');

    const res = await request(app)
      .delete('/api/bookings/999999')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(404);
    expect(res.body.error).toBeDefined();
  });
});
});