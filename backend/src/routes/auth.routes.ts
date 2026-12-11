import { Router } from 'express';
import { authController } from '../controllers/auth.controller';
import { authMiddleware, adminMiddleware } from '../middlewares/auth.middleware';

const router = Router();

router.post('/register', authController.register);
router.post('/login', authController.login);
router.get('/me', authMiddleware, authController.me);
router.get('/admin-check', authMiddleware, adminMiddleware, authController.adminCheck);

export default router;