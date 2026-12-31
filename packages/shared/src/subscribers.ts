import { z } from 'zod';
import { emailAddressSchema } from './common.js';

export const marketingConsentVersion = 'marketing-v1';
export const marketingConsentText =
  'I agree to receive occasional Overclocked updates and ticket pre-sale emails. I can unsubscribe at any time.';

export const subscribeRequestSchema = z
  .object({
    email: emailAddressSchema,
    consent: z.literal(true),
    source: z.string().trim().max(50).optional(),
    referralCode: z.string().trim().max(20).optional(),
  })
  .strict();

export type SubscribeRequest = z.infer<typeof subscribeRequestSchema>;
