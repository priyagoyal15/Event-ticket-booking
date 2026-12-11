import { eventRepository } from '../repositories/event.repository';
import { AppError } from '../middlewares/errorHandler';

export const eventService = {
  async createEvent(input: {
    eventCode: string;
    name: string;
    venue: string;
    category: string;
    dateTime: string;
    ticketPrice: number;
    seatsAvailable: number;
  }) {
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