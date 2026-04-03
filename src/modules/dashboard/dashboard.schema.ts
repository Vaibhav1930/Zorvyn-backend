import { z } from 'zod';

export const trendQuerySchema = z.object({
  body: z.object({}),
  params: z.object({}),
  query: z.object({
    startDate: z.string().datetime().optional(),
    endDate: z.string().datetime().optional(),
  }),
});
