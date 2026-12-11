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

export type UpdateEventInput = Partial<CreateEventInput>;

export const eventRepository = {
  findById(id: number) {
    return prisma.event.findUnique({ where: { id } });
  },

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

  update(id: number, data: UpdateEventInput) {
    return prisma.event.update({ where: { id }, data });
  },

  delete(id: number) {
    return prisma.event.delete({ where: { id } });
  },

  incrementSeats(id: number, seats: number) {
    return prisma.event.update({
      where: { id },
      data: { seatsAvailable: { increment: seats } },
    });
  },
};