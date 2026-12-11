import { Request, Response, NextFunction } from 'express';
import { registerSchema } from '../validators/auth.validator';
import { authService } from '../services/auth.service';

export const authController = {
  async register(req: Request, res: Response, next: NextFunction) {
    try {
      const data = registerSchema.parse(req.body);
      const user = await authService.register(data);
      return res.status(201).json({ user });
    } catch (err) {
      return next(err);
    }
  },
};