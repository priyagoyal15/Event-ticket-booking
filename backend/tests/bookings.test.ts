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

describe('Milestone 7: POST /api/events/:id/book', () => {
  it('books { tickets: 2 }, decrements seatsAvailable, and creates a CONFIRMED booking with totalPrice and bookedAt', async () => {
    const token = await getUserToken();
    const event = await seedEvent({ ticketPrice: 2500, seatsAvailable: 10 });

    const res = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${token}`)
      .send({ tickets: 2 });

    expect(res.status).toBe(201);
    expect(res.body.booking).toMatchObject({
      eventId: event.id,
      tickets: 2,
      totalPrice: 5000,
      status: 'CONFIRMED',
    });
    expect(res.body.booking.bookedAt).toBeDefined();

    const updatedEvent = await prisma.event.findUnique({
      where: { id: event.id },
    });
    expect(updatedEvent?.seatsAvailable).toBe(8);
  });

  it('rejects unauthenticated requests with 401', async () => {
    const event = await seedEvent();

    const res = await request(app)
      .post(`/api/events/${event.id}/book`)
      .send({ tickets: 2 });

    expect(res.status).toBe(401);
    expect(res.body.error).toBeDefined();
  });

  it('rejects 0, negative, decimal (1.5), or tickets > seatsAvailable with 400 and leaves seatsAvailable unchanged', async () => {
    const token = await getUserToken();
    const event = await seedEvent({ seatsAvailable: 5 });

    for (const invalidTickets of [0, -2, 1.5, 6]) {
      const res = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${token}`)
        .send({ tickets: invalidTickets });

      expect(res.status).toBe(400);
      expect(res.body.error).toBeDefined();
    }

    const unchangedEvent = await prisma.event.findUnique({
      where: { id: event.id },
    });
    expect(unchangedEvent?.seatsAvailable).toBe(5);
  });

  it('rejects booking a past event with 400', async () => {
    const token = await getUserToken();
    const pastEvent = await seedEvent({
      eventCode: 'EVT-PAST-BOOK',
      dateTime: new Date(Date.now() - 24 * 60 * 60 * 1000),
    });

    const res = await request(app)
      .post(`/api/events/${pastEvent.id}/book`)
      .set('Authorization', `Bearer ${token}`)
      .send({ tickets: 1 });

    expect(res.status).toBe(400);
    expect(res.body.error).toBeDefined();
  });

  it('returns 404 for an unknown event ID', async () => {
    const token = await getUserToken();

    const res = await request(app)
      .post('/api/events/999999/book')
      .set('Authorization', `Bearer ${token}`)
      .send({ tickets: 2 });

    expect(res.status).toBe(404);
    expect(res.body.error).toBeDefined();
  });

  it('does not change existing booking totalPrice when event ticketPrice is updated later', async () => {
    const token = await getUserToken();
    const event = await seedEvent({ ticketPrice: 2000, seatsAvailable: 10 });

    const booked = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${token}`)
      .send({ tickets: 2 });

    expect(booked.status).toBe(201);
    expect(booked.body.booking.totalPrice).toBe(4000);

    await prisma.event.update({
      where: { id: event.id },
      data: { ticketPrice: 5000 },
    });

    const savedBooking = await prisma.booking.findUnique({
      where: { id: booked.body.booking.id },
    });
    expect(savedBooking?.totalPrice).toBe(4000);
  });
});

describe('Milestone 8: GET /api/bookings/me & POST /api/bookings/:id/cancel', () => {
  it('GET /api/bookings/me returns only the logged-in user’s bookings with event details', async () => {
    const token1 = await getUserToken('user1@example.com');
    const token2 = await getUserToken('user2@example.com');

    const event1 = await seedEvent({ eventCode: 'EVT-ME-1', seatsAvailable: 20 });
    const event2 = await seedEvent({ eventCode: 'EVT-ME-2', seatsAvailable: 20 });

    await request(app)
      .post(`/api/events/${event1.id}/book`)
      .set('Authorization', `Bearer ${token1}`)
      .send({ tickets: 2 });

    await request(app)
      .post(`/api/events/${event2.id}/book`)
      .set('Authorization', `Bearer ${token2}`)
      .send({ tickets: 3 });

    const res = await request(app)
      .get('/api/bookings/me')
      .set('Authorization', `Bearer ${token1}`);

    expect(res.status).toBe(200);
    expect(res.body.bookings).toHaveLength(1);
    expect(res.body.bookings[0]).toMatchObject({
      eventId: event1.id,
      tickets: 2,
      status: 'CONFIRMED',
    });
    expect(res.body.bookings[0].event).toMatchObject({
      eventCode: 'EVT-ME-1',
    });
  });

  it('rejects unauthenticated requests to GET /api/bookings/me and POST /api/bookings/:id/cancel with 401', async () => {
    const listRes = await request(app).get('/api/bookings/me');
    expect(listRes.status).toBe(401);

    const cancelRes = await request(app).post('/api/bookings/1/cancel');
    expect(cancelRes.status).toBe(401);
  });

  it('allows owner to cancel before event start time and restores seatsAvailable', async () => {
    const token = await getUserToken('cancel@example.com');
    const event = await seedEvent({ eventCode: 'EVT-CANCEL-1', seatsAvailable: 10 });

    const booked = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${token}`)
      .send({ tickets: 4 });

    const bookingId = booked.body.booking.id;

    const cancelRes = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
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
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ tickets: 2 });

    const res = await request(app)
      .post(`/api/bookings/${booked.body.booking.id}/cancel`)
      .set('Authorization', `Bearer ${otherToken}`);

    expect(res.status).toBe(403);
    expect(res.body.error).toBeDefined();
  });

  it('rejects cancelling a booking after the event start time with 400', async () => {
    const token = await getUserToken('latecancel@example.com');
    const event = await seedEvent({ eventCode: 'EVT-CANCEL-PAST', seatsAvailable: 10 });

    const booked = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${token}`)
      .send({ tickets: 2 });

    // Move event start time into the past
    await prisma.event.update({
      where: { id: event.id },
      data: { dateTime: new Date(Date.now() - 60 * 60 * 1000) },
    });

    const cancelRes = await request(app)
      .post(`/api/bookings/${booked.body.booking.id}/cancel`)
      .set('Authorization', `Bearer ${token}`);

    expect(cancelRes.status).toBe(400);
    expect(cancelRes.body.error).toBeDefined();

    const updatedEvent = await prisma.event.findUnique({ where: { id: event.id } });
    expect(updatedEvent?.seatsAvailable).toBe(8);
  });

  it('rejects cancelling an already-cancelled booking a second time (400) and does not add seats twice', async () => {
    const token = await getUserToken('doublecancel@example.com');
    const event = await seedEvent({ eventCode: 'EVT-CANCEL-3', seatsAvailable: 10 });

    const booked = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${token}`)
      .send({ tickets: 2 });

    const bookingId = booked.body.booking.id;

    await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${token}`);

    const secondCancel = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${token}`);

    expect(secondCancel.status).toBe(400);
    expect(secondCancel.body.error).toBeDefined();

    const updatedEvent = await prisma.event.findUnique({ where: { id: event.id } });
    expect(updatedEvent?.seatsAvailable).toBe(10);
  });

  it('returns 404 when cancelling a non-existent booking ID', async () => {
    const token = await getUserToken('missing@example.com');

    const res = await request(app)
      .post('/api/bookings/999999/cancel')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(404);
    expect(res.body.error).toBeDefined();
  });
});