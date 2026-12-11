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

  describe('Milestone 4: GET /api/events & GET /api/events/search', () => {
  async function seedEvents() {
    const now = Date.now();
    const day = 24 * 60 * 60 * 1000;

    await prisma.event.createMany({
      data: [
        {
          eventCode: 'EVT-PAST-1',
          name: 'Old Jazz Night',
          venue: 'Blue Frog, Mumbai',
          category: 'Music',
          dateTime: new Date(now - 5 * day),
          ticketPrice: 1000,
          seatsAvailable: 50,
        },
        {
          eventCode: 'EVT-UP-1',
          name: 'Arijit Singh Live',
          venue: 'JLN Stadium, Delhi',
          category: 'Music',
          dateTime: new Date(now + 5 * day),
          ticketPrice: 3000,
          seatsAvailable: 200,
        },
        {
          eventCode: 'EVT-UP-2',
          name: 'Standup Comedy Special',
          venue: 'Canvas Laugh Club, Noida',
          category: 'Comedy',
          dateTime: new Date(now + 10 * day),
          ticketPrice: 800,
          seatsAvailable: 80,
        },
        {
          eventCode: 'EVT-UP-3',
          name: 'React & Node Summit',
          venue: 'India Habitat Centre, Delhi',
          category: 'Tech',
          dateTime: new Date(now + 20 * day),
          ticketPrice: 1500,
          seatsAvailable: 150,
        },
      ],
    });
  }

  it('GET /api/events returns only upcoming events (dateTime > now), excluding past ones', async () => {
    await seedEvents();

    const res = await request(app).get('/api/events');

    expect(res.status).toBe(200);
    expect(res.body.events).toHaveLength(3);
    const codes = res.body.events.map((e: { eventCode: string }) => e.eventCode);
    expect(codes).not.toContain('EVT-PAST-1');
  });

  it('GET /api/events/search filters by name, venue, and category individually', async () => {
    await seedEvents();

    const byName = await request(app).get('/api/events/search?name=arijit');
    expect(byName.status).toBe(200);
    expect(byName.body.events).toHaveLength(1);
    expect(byName.body.events[0].eventCode).toBe('EVT-UP-1');

    const byVenue = await request(app).get('/api/events/search?venue=Delhi');
    expect(byVenue.status).toBe(200);
    expect(byVenue.body.events).toHaveLength(2);

    const byCategory = await request(app).get('/api/events/search?category=Comedy');
    expect(byCategory.status).toBe(200);
    expect(byCategory.body.events).toHaveLength(1);
    expect(byCategory.body.events[0].eventCode).toBe('EVT-UP-2');
  });

  it('GET /api/events/search filters by startDate/endDate and minPrice/maxPrice', async () => {
    await seedEvents();
    const now = Date.now();
    const day = 24 * 60 * 60 * 1000;

    const startDate = new Date(now + 8 * day).toISOString();
    const endDate = new Date(now + 15 * day).toISOString();

    const byDate = await request(app).get(
      `/api/events/search?startDate=${encodeURIComponent(startDate)}&endDate=${encodeURIComponent(endDate)}`
    );
    expect(byDate.status).toBe(200);
    expect(byDate.body.events).toHaveLength(1);
    expect(byDate.body.events[0].eventCode).toBe('EVT-UP-2');

    const byPrice = await request(app).get(
      '/api/events/search?minPrice=1000&maxPrice=2000'
    );
    expect(byPrice.status).toBe(200);
    expect(byPrice.body.events).toHaveLength(1);
    expect(byPrice.body.events[0].eventCode).toBe('EVT-UP-3');
  });

  it('GET /api/events/search supports combined filters', async () => {
    await seedEvents();

    const res = await request(app).get(
      '/api/events/search?venue=Delhi&category=Music&minPrice=2000&maxPrice=4000'
    );

    expect(res.status).toBe(200);
    expect(res.body.events).toHaveLength(1);
    expect(res.body.events[0].eventCode).toBe('EVT-UP-1');
  });
});

describe('Milestone 5: PUT /api/events/:id & DELETE /api/events/:id', () => {
  it('allows an admin to update event details and keep the same eventCode', async () => {
    const adminToken = await getAuthToken('ADMIN', 'admin@example.com');
    const created = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(validEventPayload);

    const eventId = created.body.event.id;

    const res = await request(app)
      .put(`/api/events/${eventId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        ...validEventPayload,
        name: 'Coldplay Live in Delhi (Updated)',
        ticketPrice: 3200,
      });

    expect(res.status).toBe(200);
    expect(res.body.event).toMatchObject({
      id: eventId,
      eventCode: validEventPayload.eventCode,
      name: 'Coldplay Live in Delhi (Updated)',
      ticketPrice: 3200,
    });
  });

  it('rejects changing eventCode to one already used by another event (409)', async () => {
    const adminToken = await getAuthToken('ADMIN', 'admin@example.com');

    const first = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ ...validEventPayload, eventCode: 'EVT-CODE-1' });

    const second = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ ...validEventPayload, eventCode: 'EVT-CODE-2' });

    const res = await request(app)
      .put(`/api/events/${second.body.event.id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        ...validEventPayload,
        eventCode: first.body.event.eventCode,
      });

    expect(res.status).toBe(409);
    expect(res.body.error).toBeDefined();
  });

  it('returns 404 when updating or deleting a non-existent event ID', async () => {
    const adminToken = await getAuthToken('ADMIN', 'admin@example.com');

    const updateRes = await request(app)
      .put('/api/events/999999')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(validEventPayload);
    expect(updateRes.status).toBe(404);
    expect(updateRes.body.error).toBeDefined();

    const deleteRes = await request(app)
      .delete('/api/events/999999')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(deleteRes.status).toBe(404);
    expect(deleteRes.body.error).toBeDefined();
  });

  it('allows an admin to delete an event', async () => {
    const adminToken = await getAuthToken('ADMIN', 'admin@example.com');
    const created = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(validEventPayload);

    const eventId = created.body.event.id;

    const res = await request(app)
      .delete(`/api/events/${eventId}`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(200);

    const dbEvent = await prisma.event.findUnique({ where: { id: eventId } });
    expect(dbEvent).toBeNull();
  });

  it('rejects non-admin users with 403 on update and delete', async () => {
    const adminToken = await getAuthToken('ADMIN', 'admin@example.com');
    const userToken = await getAuthToken('USER', 'user@example.com');

    const created = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(validEventPayload);

    const eventId = created.body.event.id;

    const updateRes = await request(app)
      .put(`/api/events/${eventId}`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ ...validEventPayload, name: 'Hacked Name' });
    expect(updateRes.status).toBe(403);

    const deleteRes = await request(app)
      .delete(`/api/events/${eventId}`)
      .set('Authorization', `Bearer ${userToken}`);
    expect(deleteRes.status).toBe(403);
  });
});

describe('Milestone 6: POST /api/events/:id/add-seats (Admin)', () => {
  it('allows an admin to increment seatsAvailable by { seats: 50 }', async () => {
    const adminToken = await getAuthToken('ADMIN', 'admin@example.com');
    const created = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(validEventPayload);

    const eventId = created.body.event.id;

    const res = await request(app)
      .post(`/api/events/${eventId}/add-seats`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ seats: 50 });

    expect(res.status).toBe(200);
    expect(res.body.event.seatsAvailable).toBe(150);
  });

  it('rejects non-admin users with 403', async () => {
    const adminToken = await getAuthToken('ADMIN', 'admin@example.com');
    const userToken = await getAuthToken('USER', 'user@example.com');

    const created = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(validEventPayload);

    const eventId = created.body.event.id;

    const res = await request(app)
      .post(`/api/events/${eventId}/add-seats`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ seats: 50 });

    expect(res.status).toBe(403);
    expect(res.body.error).toBeDefined();
  });

  it('rejects 0, negative, or decimal seat values with 400', async () => {
    const adminToken = await getAuthToken('ADMIN', 'admin@example.com');
    const created = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(validEventPayload);

    const eventId = created.body.event.id;

    for (const invalidSeats of [0, -10, 5.5]) {
      const res = await request(app)
        .post(`/api/events/${eventId}/add-seats`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ seats: invalidSeats });

      expect(res.status).toBe(400);
      expect(res.body.error).toBeDefined();
    }
  });

  it('returns 404 for an unknown event ID', async () => {
    const adminToken = await getAuthToken('ADMIN', 'admin@example.com');

    const res = await request(app)
      .post('/api/events/999999/add-seats')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ seats: 50 });

    expect(res.status).toBe(404);
    expect(res.body.error).toBeDefined();
  });
});
});