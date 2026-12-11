import { z } from 'zod';

export const createEventSchema = z.object({
  eventCode: z.string().trim().min(1, 'Event code is required'),
  name: z.string().trim().min(1, 'Event name is required'),
  venue: z.string().trim().min(1, 'Venue is required'),
  category: z.string().trim().min(1, 'Category is required'),
  dateTime: z.string().refine((val) => !isNaN(Date.parse(val)), {
    message: 'Invalid dateTime format',
  }),
  ticketPrice: z.number().min(0, 'Ticket price cannot be negative'),
  seatsAvailable: z
    .number()
    .int('Seats must be an integer')
    .min(0, 'Seats available cannot be negative'),
});

export type CreateEventDTO = z.infer<typeof createEventSchema>;