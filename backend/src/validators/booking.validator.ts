import { z } from 'zod';

export const bookEventSchema = z.object({
  tickets: z
    .number()
    .int('Tickets must be an integer')
    .positive('Tickets must be greater than 0'),
});

export type BookEventDTO = z.infer<typeof bookEventSchema>;