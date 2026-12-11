import { Prisma } from '@prisma/client';
import { prisma } from '../config/prisma';

export interface CreateEventInput {
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  dateTime: Date;
  ticketPrice: number;
  seatsAvailable: number;
}

export const eventRepository = {
  findByCode(eventCode: string) {
    return prisma.event.findUnique({ where: { eventCode } });
  },

  create(data: CreateEventInput) {
    return prisma.event.create({ data });
  },

  findUpcoming() {
    return prisma.event.findMany({
      where: { dateTime: { gt: new Date() } },
      orderBy: { dateTime: 'asc' },
    });
  },

  search(where: Prisma.EventWhereInput) {
    return prisma.event.findMany({
      where,
      orderBy: { dateTime: 'asc' },
    });
  },
};