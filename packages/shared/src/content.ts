import { z } from 'zod';

export const saleStateSchema = z.enum([
  'coming_soon',
  'presale',
  'on_sale',
  'sold_out',
  'cancelled',
  'past',
]);

export const siteContentSchema = z
  .object({
    shows: z.array(
      z.object({
        slug: z.string(),
        city: z.string(),
        country: z.string(),
        venue: z.string(),
        startsAt: z.string(),
        doorsAt: z.string(),
        timeZone: z.string(),
        currency: z.enum(['GBP', 'EUR']),
        saleState: saleStateSchema,
        presaleAt: z.string().nullable(),
        generalSaleAt: z.string().nullable(),
        ticketTypes: z.array(
          z.object({
            id: z.string().uuid(),
            name: z.string(),
            description: z.string().optional(),
            priceMinor: z.number().int(),
            maxPerOrder: z.number().int(),
            availability: z.enum(['available', 'low', 'sold_out']),
            left: z.number().int().optional(),
          }),
        ),
      }),
    ),
    albums: z.array(
      z.object({
        slug: z.string(),
        title: z.string(),
        releasedOn: z.string(),
        story: z.string(),
        coverImage: z.string(),
        listenUrl: z.string().nullable(),
      }),
    ),
    cities: z.array(
      z.object({
        id: z.string(),
        name: z.string(),
        country: z.string(),
        status: z.enum(['open', 'booked']),
        votes: z.number().int(),
        showSlug: z.string().nullable(),
      }),
    ),
    chatEnabled: z.boolean(),
    paymentsMode: z.enum(['fake', 'test', 'live']),
  })
  .strict();

export type SiteContent = z.infer<typeof siteContentSchema>;
