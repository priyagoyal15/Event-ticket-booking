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
};