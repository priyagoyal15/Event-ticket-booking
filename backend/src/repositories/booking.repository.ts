import { prisma } from '../config/prisma';
import { AppError } from '../middlewares/errorHandler';

export const bookingRepository = {
  async createBookingWithSeatDecrement(input: {
    userId: number;
    eventId: number;
    seats: number;
    totalPrice: number;
  }) {
    return prisma.$transaction(async (tx) => {
      const updated = await tx.event.updateMany({
        where: {
          id: input.eventId,
          seatsAvailable: { gte: input.seats },
        },
        data: {
          seatsAvailable: { decrement: input.seats },
        },
      });

      if (updated.count === 0) {
        throw new AppError(400, 'Not enough seats available');
      }

      return tx.booking.create({
        data: {
          userId: input.userId,
          eventId: input.eventId,
          tickets: input.seats,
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
    return prisma.booking.findUnique({ where: { id } });
  },

  async cancelBookingAndRestoreSeats(
    bookingId: number,
    eventId: number,
    tickets: number
  ) {
    return prisma.$transaction(async (tx) => {
      const cancelledBooking = await tx.booking.update({
        where: { id: bookingId },
        data: { status: 'CANCELLED' },
      });

      await tx.event.update({
        where: { id: eventId },
        data: { seatsAvailable: { increment: tickets } },
      });

      return cancelledBooking;
    });
  },
};