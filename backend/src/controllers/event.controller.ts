import { Request, Response, NextFunction } from 'express';
import {
  createEventSchema,
  searchEventsSchema,
  updateEventSchema,
  addSeatsSchema,
} from '../validators/event.validator';
import { eventService } from '../services/event.service';
import { AppError } from '../middlewares/errorHandler';

function parseEventId(rawId: string | string[] | undefined): number {
  const value = Array.isArray(rawId) ? rawId[0] : rawId;
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError(400, 'Invalid event ID');
  }
  return id;
}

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

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const id = parseEventId(req.params.id);
      const data = updateEventSchema.parse(req.body);
      const event = await eventService.updateEvent(id, data);
      return res.status(200).json({ event });
    } catch (err) {
      return next(err);
    }
  },

  async remove(req: Request, res: Response, next: NextFunction) {
    try {
      const id = parseEventId(req.params.id);
      await eventService.deleteEvent(id);
      return res.status(200).json({ message: 'Event deleted successfully' });
    } catch (err) {
      return next(err);
    }
  },

  async addSeats(req: Request, res: Response, next: NextFunction) {
    try {
      const id = parseEventId(req.params.id);
      const { seats } = addSeatsSchema.parse(req.body);
      const event = await eventService.addSeats(id, seats);
      return res.status(200).json({ event });
    } catch (err) {
      return next(err);
    }
  },
};