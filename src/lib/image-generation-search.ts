import { z } from 'zod';

export const imageGenerationSearchSchema = z.object({
  // TanStack Router JSON-parses query values, including numeric prompts.
  // Draft links should never fail the whole page because of their contents.
  prompt: z.preprocess(
    (value) =>
      typeof value === 'string'
        ? value.slice(0, 4000)
        : typeof value === 'number' || typeof value === 'boolean'
          ? String(value)
          : undefined,
    z.string().optional()
  ),
  paywall: z.coerce.string().pipe(z.literal('1')).optional().catch(undefined),
});
