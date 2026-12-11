import { Request, Response, NextFunction } from 'express';
import {
  createEventSchema,
  searchEventsSchema,
} from '../validators/event.validator';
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

  async list(_req: Request, res: Response, next: NextFunction) {
    try {
      const events = await eventService.listUpcomingEvents();
      return res.status(200).json({ events });
    } catch (err) {
      return next(err);
    }
  },

  async search(req: Request, res: Response, next: NextFunction) {
    try {
      const filters = searchEventsSchema.parse(req.query);
      const events = await eventService.searchEvents(filters);
      return res.status(200).json({ events });
    } catch (err) {
      return next(err);
    }
  },
};