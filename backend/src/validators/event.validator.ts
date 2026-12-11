import { z } from 'zod';

const optionalNumber = z.preprocess(
  (val) => (val === '' || val === undefined ? undefined : val),
  z.coerce.number().min(0, 'Price cannot be negative').optional()
);

const optionalDate = z.preprocess(
  (val) => (val === '' || val === undefined ? undefined : val),
  z
    .string()
    .refine((val) => !isNaN(Date.parse(val)), { message: 'Invalid date format' })
    .optional()
);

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

export const searchEventsSchema = z.object({
  name: z.string().trim().optional(),
  venue: z.string().trim().optional(),
  category: z.string().trim().optional(),
  startDate: optionalDate,
  endDate: optionalDate,
  minPrice: optionalNumber,
  maxPrice: optionalNumber,
});

export type CreateEventDTO = z.infer<typeof createEventSchema>;
export type SearchEventsDTO = z.infer<typeof searchEventsSchema>;

export const updateEventSchema = createEventSchema.partial();

export type UpdateEventDTO = z.infer<typeof updateEventSchema>;

export const addSeatsSchema = z.object({
  seats: z
    .number()
    .int('Seats must be an integer')
    .positive('Seats must be greater than 0'),
});

export type AddSeatsDTO = z.infer<typeof addSeatsSchema>;