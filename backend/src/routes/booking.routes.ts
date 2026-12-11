import { Router } from 'express';
import { bookingController } from '../controllers/booking.controller';
import { authMiddleware } from '../middlewares/auth.middleware';

const router = Router();

router.get('/my', authMiddleware, bookingController.listMyBookings);
router.post('/', authMiddleware, bookingController.create);
router.delete('/:id', authMiddleware, bookingController.cancel);

export default router;