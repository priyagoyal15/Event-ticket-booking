import { Router } from 'express';
import { eventController } from '../controllers/event.controller';
import { bookingController } from '../controllers/booking.controller';
import { authMiddleware, adminMiddleware } from '../middlewares/auth.middleware';

const router = Router();

router.get('/', eventController.list);
router.get('/search', eventController.search);
router.post('/', authMiddleware, adminMiddleware, eventController.create);
router.put('/:id', authMiddleware, adminMiddleware, eventController.update);
router.delete('/:id', authMiddleware, adminMiddleware, eventController.remove);
router.post(
  '/:id/add-seats',
  authMiddleware,
  adminMiddleware,
  eventController.addSeats
);
router.post('/:id/book', authMiddleware, bookingController.create);

export default router;