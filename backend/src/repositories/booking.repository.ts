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
};