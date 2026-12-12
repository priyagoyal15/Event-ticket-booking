import { eventRepository } from '../repositories/event.repository';
import { bookingRepository } from '../repositories/booking.repository';
import { AppError } from '../middlewares/errorHandler';

export const bookingService = {
  async bookTickets(userId: number, eventId: number, tickets: number) {
    const event = await eventRepository.findById(eventId);
    if (!event) {
      throw new AppError(404, 'Event not found');
    }

    if (event.dateTime <= new Date()) {
      throw new AppError(400, 'Cannot book tickets for a past event');
    }

    if (event.seatsAvailable < tickets) {
      throw new AppError(400, 'Not enough seats available');
    }

    const totalPrice = event.ticketPrice * tickets;

    return bookingRepository.createBookingWithSeatDecrement({
      userId,
      eventId,
      tickets,
      totalPrice,
    });
  },

  getUserBookings(userId: number) {
    return bookingRepository.findByUserId(userId);
  },

  async cancelBooking(userId: number, bookingId: number) {
    const booking = await bookingRepository.findById(bookingId);
    if (!booking) {
      throw new AppError(404, 'Booking not found');
    }

    if (booking.userId !== userId) {
      throw new AppError(403, 'You are not authorized to cancel this booking');
    }

    if (booking.status === 'CANCELLED') {
      throw new AppError(400, 'Booking is already cancelled');
    }

    if (booking.event.dateTime <= new Date()) {
      throw new AppError(400, 'Cannot cancel booking after event start time');
    }

    return bookingRepository.cancelBookingAndRestoreSeats(
      booking.id,
      booking.eventId,
      booking.tickets
    );
  },
};