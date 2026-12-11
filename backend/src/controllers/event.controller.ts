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
      const { name, venue, category, startDate, endDate, minPrice, maxPrice } =
        req.query;

      const events = await eventService.searchEvents({
        name: typeof name === 'string' ? name : undefined,
        venue: typeof venue === 'string' ? venue : undefined,
        category: typeof category === 'string' ? category : undefined,
        startDate: typeof startDate === 'string' ? startDate : undefined,
        endDate: typeof endDate === 'string' ? endDate : undefined,
        minPrice:
          typeof minPrice === 'string' && minPrice !== ''
            ? Number(minPrice)
            : undefined,
        maxPrice:
          typeof maxPrice === 'string' && maxPrice !== ''
            ? Number(maxPrice)
            : undefined,
      });

      return res.status(200).json({ events });
    } catch (err) {
      return next(err);
    }
  },
};