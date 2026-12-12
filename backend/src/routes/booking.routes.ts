import { Router } from 'express';
import { bookingController } from '../controllers/booking.controller';
import { authMiddleware } from '../middlewares/auth.middleware';

const router = Router();

router.get('/me', authMiddleware, bookingController.listMyBookings);
router.post('/:id/cancel', authMiddleware, bookingController.cancel);

export default router;