import { Router } from 'express';
import { eventController } from '../controllers/event.controller';
import { authMiddleware, adminMiddleware } from '../middlewares/auth.middleware';

const router = Router();

router.post('/', authMiddleware, adminMiddleware, eventController.create);

export default router;