import { z } from 'zod';

export const loginRequestSchema = z
  .object({
    username: z.string().meta({ description: 'MetricFlow username.' }),
    password: z.string().meta({ description: 'MetricFlow password.' }),
  })
  .meta({ id: 'LoginRequest' });
