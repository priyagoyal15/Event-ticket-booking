import { Prisma } from '@prisma/client';
import { eventRepository } from '../repositories/event.repository';
import { AppError } from '../middlewares/errorHandler';
import { CreateEventDTO } from '../validators/event.validator';

export interface SearchEventsFilters {
  name?: string;
  venue?: string;
  category?: string;
  startDate?: string;
  endDate?: string;
  minPrice?: number;
  maxPrice?: number;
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

  searchEvents(filters: SearchEventsFilters) {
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
};