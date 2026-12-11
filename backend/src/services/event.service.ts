import { Prisma } from '@prisma/client';
import { eventRepository } from '../repositories/event.repository';
import { AppError } from '../middlewares/errorHandler';
import {
  CreateEventDTO,
  SearchEventsDTO,
  UpdateEventDTO,
} from '../validators/event.validator';

async function getEventOrThrow(id: number) {
  const event = await eventRepository.findById(id);
  if (!event) {
    throw new AppError(404, 'Event not found');
  }
  return event;
}

export const eventService = {
  async createEvent(input: CreateEventDTO) {
    const existing = await eventRepository.findByCode(input.eventCode);
    if (existing) {
      throw new AppError(409, 'Event code already exists');
    }

    return eventRepository.create({
      ...input,
      dateTime: new Date(input.dateTime),
    });
  },

  listUpcomingEvents() {
    return eventRepository.findUpcoming();
  },

  searchEvents(filters: SearchEventsDTO) {
    const where: Prisma.EventWhereInput = {};

    if (filters.name) {
      where.name = { contains: filters.name };
    }
    if (filters.venue) {
      where.venue = { contains: filters.venue };
    }
    if (filters.category) {
      where.category = { contains: filters.category };
    }

    const dateFilter: Prisma.DateTimeFilter = { gt: new Date() };
    if (filters.startDate) {
      dateFilter.gte = new Date(filters.startDate);
    }
    if (filters.endDate) {
      dateFilter.lte = new Date(filters.endDate);
    }
    where.dateTime = dateFilter;

    if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
      const priceFilter: Prisma.FloatFilter = {};
      if (filters.minPrice !== undefined) {
        priceFilter.gte = filters.minPrice;
      }
      if (filters.maxPrice !== undefined) {
        priceFilter.lte = filters.maxPrice;
      }
      where.ticketPrice = priceFilter;
    }

    return eventRepository.search(where);
  },

  async updateEvent(id: number, input: UpdateEventDTO) {
    const existingEvent = await getEventOrThrow(id);

    if (input.eventCode && input.eventCode !== existingEvent.eventCode) {
      const codeOwner = await eventRepository.findByCode(input.eventCode);
      if (codeOwner && codeOwner.id !== id) {
        throw new AppError(409, 'Event code already exists');
      }
    }

    const { dateTime, ...rest } = input;
    return eventRepository.update(id, {
      ...rest,
      ...(dateTime ? { dateTime: new Date(dateTime) } : {}),
    });
  },

  async deleteEvent(id: number) {
    await getEventOrThrow(id);
    await eventRepository.delete(id);
  },

  async addSeats(id: number, seats: number) {
    await getEventOrThrow(id);
    return eventRepository.incrementSeats(id, seats);
  },
};