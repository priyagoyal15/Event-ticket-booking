import { eventRepository } from '../repositories/event.repository';
import { bookingRepository } from '../repositories/booking.repository';
import { AppError } from '../middlewares/errorHandler';
import { CreateBookingDTO } from '../validators/booking.validator';

export const bookingService = {
  async bookTickets(userId: number, input: CreateBookingDTO) {
    const event = await eventRepository.findById(input.eventId);
    if (!event) {
      throw new AppError(404, 'Event not found');
    }

    if (event.dateTime <= new Date()) {
      throw new AppError(400, 'Cannot book tickets for a past event');
    }

    if (event.seatsAvailable < input.seats) {
      throw new AppError(400, 'Not enough seats available');
    }

    const totalPrice = event.ticketPrice * input.seats;

    return bookingRepository.createBookingWithSeatDecrement({
      userId,
      eventId: input.eventId,
      seats: input.seats,
      totalPrice,
    });
  },
};