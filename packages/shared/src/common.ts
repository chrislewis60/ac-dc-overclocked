import { z } from 'zod';

export const emailAddressSchema = z.string().trim().max(254).email();

export const problemDetailsSchema = z
  .object({
    type: z.string(),
    title: z.string(),
    status: z.number().int().min(400).max(599),
    detail: z.string(),
    code: z.string(),
    requestId: z.string(),
  })
  .strict();

export function emailKey(email: string): string {
  return email.trim().toLowerCase();
}

export type ProblemDetails = z.infer<typeof problemDetailsSchema>;
