import { z } from 'zod';

export const createBookingSchema = z.object({
  eventId: z
    .number()
    .int('Event ID must be an integer')
    .positive('Event ID must be a positive integer'),
  seats: z
    .number()
    .int('Seats must be an integer')
    .positive('Seats must be greater than 0'),
});

export type CreateBookingDTO = z.infer<typeof createBookingSchema>;