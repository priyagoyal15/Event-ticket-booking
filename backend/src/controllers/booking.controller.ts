import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middlewares/auth.middleware';
import { bookEventSchema } from '../validators/booking.validator';
import { bookingService } from '../services/booking.service';
import { AppError } from '../middlewares/errorHandler';
import { parsePositiveIntId } from '../utils/parseId';

function getAuthenticatedUserId(req: AuthRequest): number {
  if (!req.user) {
    throw new AppError(401, 'Authentication required');
  }
  return req.user.userId;
}

export const bookingController = {
  async create(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const userId = getAuthenticatedUserId(req);
      const eventId = parsePositiveIntId(req.params.id, 'event ID');
      const { tickets } = bookEventSchema.parse(req.body);
      const booking = await bookingService.bookTickets(userId, eventId, tickets);
      return res.status(201).json({ booking });
    } catch (err) {
      return next(err);
    }
  },

  async listMyBookings(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const userId = getAuthenticatedUserId(req);
      const bookings = await bookingService.getUserBookings(userId);
      return res.status(200).json({ bookings });
    } catch (err) {
      return next(err);
    }
  },

  async cancel(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const userId = getAuthenticatedUserId(req);
      const bookingId = parsePositiveIntId(req.params.id, 'booking ID');
      const booking = await bookingService.cancelBooking(userId, bookingId);
      return res.status(200).json({ booking });
    } catch (err) {
      return next(err);
    }
  },
};