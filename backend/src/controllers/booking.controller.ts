import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middlewares/auth.middleware';
import { createBookingSchema } from '../validators/booking.validator';
import { bookingService } from '../services/booking.service';
import { AppError } from '../middlewares/errorHandler';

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
      const data = createBookingSchema.parse(req.body);
      const booking = await bookingService.bookTickets(userId, data);
      return res.status(201).json({ booking });
    } catch (err) {
      return next(err);
    }
  },
};