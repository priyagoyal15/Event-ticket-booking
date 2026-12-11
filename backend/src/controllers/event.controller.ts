import { Request, Response, NextFunction } from 'express';
import { createEventSchema } from '../validators/event.validator';
import { eventService } from '../services/event.service';

export const eventController = {
  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const data = createEventSchema.parse(req.body);
      const event = await eventService.createEvent(data);
      return res.status(201).json({ event });
    } catch (err) {
      return next(err);
    }
  },
};