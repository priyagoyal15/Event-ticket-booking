import { prisma } from '../config/prisma';
import { AppError } from '../middlewares/errorHandler';

export const bookingRepository = {
  async createBookingWithSeatDecrement(input: {
    userId: number;
    eventId: number;
    tickets: number;
    totalPrice: number;
  }) {
    return prisma.$transaction(async (tx) => {
      const updated = await tx.event.updateMany({
        where: {
          id: input.eventId,
          seatsAvailable: { gte: input.tickets },
        },
        data: {
          seatsAvailable: { decrement: input.tickets },
        },
      });

      if (updated.count === 0) {
        throw new AppError(400, 'Not enough seats available');
      }

      return tx.booking.create({
        data: {
          userId: input.userId,
          eventId: input.eventId,
          tickets: input.tickets,
          totalPrice: input.totalPrice,
        },
      });
    });
  },

  findByUserId(userId: number) {
    return prisma.booking.findMany({
      where: { userId },
      include: { event: true },
      orderBy: { bookedAt: 'desc' },
    });
  },

  findById(id: number) {
    return prisma.booking.findUnique({
      where: { id },
      include: { event: true },
    });
  },

  async cancelBookingAndRestoreSeats(
    bookingId: number,
    eventId: number,
    tickets: number
  ) {
    return prisma.$transaction(async (tx) => {
      const updated = await tx.booking.updateMany({
        where: { id: bookingId, status: 'CONFIRMED' },
        data: { status: 'CANCELLED' },
      });

      if (updated.count === 0) {
        throw new AppError(400, 'Booking is already cancelled');
      }

      await tx.event.update({
        where: { id: eventId },
        data: { seatsAvailable: { increment: tickets } },
      });

      return tx.booking.findUniqueOrThrow({ where: { id: bookingId } });
    });
  },
};