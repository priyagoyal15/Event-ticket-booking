import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { AppError } from './errorHandler';

export interface AuthPayload {
  userId: number;
  email: string;
  role: string;
}

export interface AuthRequest extends Request {
  user?: AuthPayload;
}

export function authMiddleware(
  req: AuthRequest,
  _res: Response,
  next: NextFunction
) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(new AppError(401, 'Authentication token required'));
  }

  const token = authHeader.split(' ')[1];
  const secret = process.env.JWT_SECRET || 'test-secret';

  try {
    const decoded = jwt.verify(token, secret) as AuthPayload;
    req.user = decoded;
    return next();
  } catch {
    return next(new AppError(401, 'Invalid or expired token'));
  }
}

export function adminMiddleware(
  req: AuthRequest,
  _res: Response,
  next: NextFunction
) {
  if (!req.user || req.user.role !== 'ADMIN') {
    return next(new AppError(403, 'Admin access required'));
  }
  return next();
}