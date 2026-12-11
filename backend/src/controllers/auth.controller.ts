import { Request, Response, NextFunction } from 'express';
import { registerSchema } from '../validators/auth.validator';
import { authService } from '../services/auth.service';
import { AppError } from '../middlewares/errorHandler';

export const authController = {
  async register(req: Request, res: Response, next: NextFunction) {
    try {
      const parsed = registerSchema.safeParse(req.body);
      if (!parsed.success) {
        const message = parsed.error.issues[0]?.message || 'Invalid input';
        throw new AppError(400, message);
      }

      const user = await authService.register(parsed.data);
      return res.status(201).json({ user });
    } catch (err) {
      return next(err);
    }
  },
};