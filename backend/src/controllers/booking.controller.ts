import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middlewares/auth.middleware';
import { createBookingSchema } from '../validators/booking.validator';
import { bookingService } from '../services/booking.service';
import { AppError } from '../middlewares/errorHandler';

export const bookingController = {
  async create(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        throw new AppError(401, 'Authentication required');
      }

      const data = createBookingSchema.parse(req.body);
      const booking = await bookingService.bookTickets(req.user.userId, data);
      return res.status(201).json({ booking });
    } catch (err) {
      return next(err);
    }
  },
};