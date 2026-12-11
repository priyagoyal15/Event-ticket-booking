import { Request, Response, NextFunction } from 'express';
import { registerSchema, loginSchema } from '../validators/auth.validator';
import { authService } from '../services/auth.service';
import { AuthRequest } from '../middlewares/auth.middleware';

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

  async login(req: Request, res: Response, next: NextFunction) {
    try {
      const data = loginSchema.parse(req.body);
      const result = await authService.login(data);
      return res.status(200).json(result);
    } catch (err) {
      return next(err);
    }
  },

  me(req: AuthRequest, res: Response) {
    return res.status(200).json({ user: req.user });
  },

  adminCheck(_req: AuthRequest, res: Response) {
    return res.status(200).json({ message: 'Admin access granted' });
  },
};