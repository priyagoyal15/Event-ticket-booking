import { eventRepository } from '../repositories/event.repository';
import { AppError } from '../middlewares/errorHandler';
import { CreateEventDTO } from '../validators/event.validator';

export const eventService = {
  async createEvent(input: CreateEventDTO) {
    const existing = await eventRepository.findByCode(input.eventCode);
    if (existing) {
      throw new AppError(409, 'Event code already exists');
    }

    return eventRepository.create({
      ...input,
      dateTime: new Date(input.dateTime),
    });
  },
};