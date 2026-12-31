import { randomUUID } from 'node:crypto';
import type Database from 'better-sqlite3';
import { z } from 'zod';
import { HttpError } from '../http/errors.js';
import type { Clock } from '../services/clock.js';
import { recordAudit } from './audit.js';

const slugSchema = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);

interface LocalDateTimeParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
}

function readLocalDateTimeParts(value: string): LocalDateTimeParts | undefined {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(value);
  if (!match) {
    return undefined;
  }
  const [yearText, monthText, dayText, hourText, minuteText] = match.slice(1);
  if (
    yearText === undefined ||
    monthText === undefined ||
    dayText === undefined ||
    hourText === undefined ||
    minuteText === undefined
  ) {
    return undefined;
  }
  const parts = {
    year: Number(yearText),
    month: Number(monthText),
    day: Number(dayText),
    hour: Number(hourText),
    minute: Number(minuteText),
  };
  return Object.values(parts).every(Number.isInteger) ? parts : undefined;
}

function isValidLocalDateTime(value: string): boolean {
  const parts = readLocalDateTimeParts(value);
  if (!parts) {
    return false;
  }
  const parsed = new Date(0);
  parsed.setUTCFullYear(parts.year, parts.month - 1, parts.day);
  parsed.setUTCHours(parts.hour, parts.minute, 0, 0);
  return (
    parsed.getUTCFullYear() === parts.year &&
    parsed.getUTCMonth() === parts.month - 1 &&
    parsed.getUTCDate() === parts.day &&
    parsed.getUTCHours() === parts.hour &&
    parsed.getUTCMinutes() === parts.minute
  );
}

const localDateTimeSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/)
  .refine(isValidLocalDateTime);
const timeZoneSchema = z
  .string()
  .min(1)
  .max(100)
  .refine((value) => {
    try {
      new Intl.DateTimeFormat('en-GB', { timeZone: value }).format();
      return true;
    } catch {
      return false;
    }
  });
const ticketTypeSchema = z
  .object({
    id: z.string().uuid().optional(),
    name: z.string().trim().min(1).max(100),
    description: z.string().max(500),
    priceMinor: z.number().int().min(100),
    capacity: z.number().int().min(1),
    maxPerOrder: z.number().int().min(1).max(10),
  })
  .strict();
const standaloneTicketTypeSchema = z
  .object({
    showId: z.string().uuid(),
    name: z.string().trim().min(1).max(100),
    description: z.string().max(500),
    priceMinor: z.number().int().min(100),
    capacity: z.number().int().min(1),
    maxPerOrder: z.number().int().min(1).max(10),
  })
  .strict();

export const showInputSchema = z
  .object({
    slug: slugSchema,
    city: z.string().trim().min(1).max(100),
    country: z.string().regex(/^[A-Z]{2}$/),
    venue: z.string().trim().min(1).max(100),
    startsAt: localDateTimeSchema,
    doorsAt: localDateTimeSchema,
    timeZone: timeZoneSchema,
    currency: z.enum(['GBP', 'EUR']),
    status: z.enum(['draft', 'published', 'cancelled']),
    presaleAt: z.string().datetime({ offset: true }).nullable(),
    generalSaleAt: z.string().datetime({ offset: true }).nullable(),
    ticketTypes: z.array(ticketTypeSchema).max(50),
  })
  .strict()
  .refine((show) => show.doorsAt <= show.startsAt, {
    path: ['doorsAt'],
    message: 'Doors must not open after the show starts.',
  })
  .refine(
    (show) =>
      show.presaleAt === null || show.generalSaleAt === null || show.presaleAt < show.generalSaleAt,
    { path: ['presaleAt'], message: 'Pre-sale must start before general sale.' },
  )
  .refine(
    (show) =>
      show.status !== 'published' || show.generalSaleAt !== null || show.ticketTypes.length === 0,
    { path: ['generalSaleAt'], message: 'A published show with tickets needs a sale date.' },
  )
  .refine(
    (show) =>
      new Set(show.ticketTypes.map((ticket) => ticket.name.toLocaleLowerCase())).size ===
      show.ticketTypes.length,
    { path: ['ticketTypes'], message: 'Ticket type names must be unique within a show.' },
  );

export const albumInputSchema = z
  .object({
    slug: slugSchema,
    title: z.string().trim().min(1).max(100),
    releasedOn: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/)
      .refine((value) => isValidLocalDateTime(`${value}T00:00`)),
    story: z.string().max(2000),
    coverImage: z
      .string()
      .regex(/^\/images\/[A-Za-z0-9._/-]+$/)
      .refine((value) => !value.includes('..')),
    listenUrl: z.string().url().startsWith('https://').nullable(),
    sortOrder: z.number().int().min(0).max(10000),
    published: z.boolean(),
  })
  .strict();

type ShowInput = z.infer<typeof showInputSchema>;

interface ShowRow {
  id: string;
  slug: string;
  city: string;
  country: string;
  venue: string;
  starts_at_local: string;
  doors_at_local: string;
  starts_at_utc: string;
  doors_at_utc: string;
  time_zone: string;
  currency: string;
  status: string;
  presale_at: string | null;
  general_sale_at: string | null;
}

interface TicketTypeRow {
  id: string;
  name: string;
  description: string;
  price_minor: number;
  capacity: number;
  max_per_order: number;
}

interface AdminTicketTypeRow {
  id: string;
  show_id: string;
  show_slug: string;
  name: string;
  description: string;
  price_minor: number;
  capacity: number;
  max_per_order: number;
}

interface AlbumRow {
  id: string;
  slug: string;
  title: string;
  released_on: string;
  story: string;
  cover_image: string;
  listen_url: string | null;
  sort_order: number;
  published: number;
}

function utcParts(value: Date, timeZone: string): LocalDateTimeParts {
  const formatted = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(value);
  const values = new Map(formatted.map((part) => [part.type, part.value]));
  const read = (name: 'year' | 'month' | 'day' | 'hour' | 'minute'): number => {
    const part = values.get(name);
    if (part === undefined) {
      throw new Error(`Time zone formatter omitted ${name}`);
    }
    return Number(part);
  };
  return {
    year: read('year'),
    month: read('month'),
    day: read('day'),
    hour: read('hour'),
    minute: read('minute'),
  };
}

function localToUtc(value: string, timeZone: string): string {
  const parts = readLocalDateTimeParts(value);
  if (!parts) {
    throw new HttpError(400, 'invalid_local_time', 'Enter a valid local date and time.');
  }
  const target = new Date(0);
  target.setUTCFullYear(parts.year, parts.month - 1, parts.day);
  target.setUTCHours(parts.hour, parts.minute, 0, 0);
  const targetTime = target.getTime();
  const candidateTimes = new Set<number>();

  for (let delta = -48; delta <= 48; delta += 6) {
    const sampleTime = targetTime + delta * 60 * 60 * 1000;
    const local = utcParts(new Date(sampleTime), timeZone);
    const localAsUtc = new Date(0);
    localAsUtc.setUTCFullYear(local.year, local.month - 1, local.day);
    localAsUtc.setUTCHours(local.hour, local.minute, 0, 0);
    const offset = localAsUtc.getTime() - sampleTime;
    const candidate = targetTime - offset;
    const displayed = utcParts(new Date(candidate), timeZone);
    if (
      displayed.year === parts.year &&
      displayed.month === parts.month &&
      displayed.day === parts.day &&
      displayed.hour === parts.hour &&
      displayed.minute === parts.minute
    ) {
      candidateTimes.add(candidate);
    }
  }

  if (candidateTimes.size !== 1) {
    throw new HttpError(
      400,
      'invalid_local_time',
      'The show time is ambiguous or does not exist in the selected time zone.',
    );
  }
  const candidate = candidateTimes.values().next().value;
  if (candidate === undefined) {
    throw new Error('A local time candidate was lost after validation');
  }
  return new Date(candidate).toISOString();
}

function ticketTypesFor(database: Database.Database, showId: string) {
  return database
    .prepare<[string], TicketTypeRow>(
      `SELECT id, name, description, price_minor, capacity, max_per_order
       FROM ticket_types WHERE show_id = ? ORDER BY rowid`,
    )
    .all(showId)
    .map((ticket) => ({
      id: ticket.id,
      name: ticket.name,
      description: ticket.description,
      priceMinor: ticket.price_minor,
      capacity: ticket.capacity,
      maxPerOrder: ticket.max_per_order,
    }));
}

function mapShow(database: Database.Database, show: ShowRow) {
  return {
    id: show.id,
    slug: show.slug,
    city: show.city,
    country: show.country,
    venue: show.venue,
    startsAt: show.starts_at_local.replace(' ', 'T'),
    doorsAt: show.doors_at_local.replace(' ', 'T'),
    timeZone: show.time_zone,
    currency: show.currency,
    status: show.status,
    presaleAt: show.presale_at,
    generalSaleAt: show.general_sale_at,
    ticketTypes: ticketTypesFor(database, show.id),
  };
}

function mapAlbum(album: AlbumRow) {
  return {
    id: album.id,
    slug: album.slug,
    title: album.title,
    releasedOn: album.released_on,
    story: album.story,
    coverImage: album.cover_image,
    listenUrl: album.listen_url,
    sortOrder: album.sort_order,
    published: album.published === 1,
  };
}

function mapAdminTicketType(ticket: AdminTicketTypeRow) {
  return {
    id: ticket.id,
    showId: ticket.show_id,
    showSlug: ticket.show_slug,
    name: ticket.name,
    description: ticket.description,
    priceMinor: ticket.price_minor,
    capacity: ticket.capacity,
    maxPerOrder: ticket.max_per_order,
  };
}

function getTicketTypeOrThrow(database: Database.Database, id: string): AdminTicketTypeRow {
  const ticket = database
    .prepare<[string], AdminTicketTypeRow>(
      `SELECT ticket_types.id, ticket_types.show_id, shows.slug AS show_slug,
              ticket_types.name, ticket_types.description, ticket_types.price_minor,
              ticket_types.capacity, ticket_types.max_per_order
       FROM ticket_types
       JOIN shows ON shows.id = ticket_types.show_id
       WHERE ticket_types.id = ?`,
    )
    .get(id);
  if (!ticket) {
    throw new HttpError(404, 'content_not_found', 'The requested content was not found.');
  }
  return ticket;
}

function ensureShowExists(database: Database.Database, showId: string): void {
  if (!database.prepare<[string]>('SELECT 1 FROM shows WHERE id = ?').get(showId)) {
    throw new HttpError(404, 'content_not_found', 'The requested show was not found.');
  }
}

function ensureTicketNameAvailable(
  database: Database.Database,
  showId: string,
  name: string,
  exceptId?: string,
): void {
  const conflict = exceptId
    ? database
        .prepare<[string, string, string]>(
          `SELECT id FROM ticket_types
           WHERE show_id = ? AND lower(name) = lower(?) AND id != ?`,
        )
        .get(showId, name, exceptId)
    : database
        .prepare<[string, string]>(
          `SELECT id FROM ticket_types WHERE show_id = ? AND lower(name) = lower(?)`,
        )
        .get(showId, name);
  if (conflict) {
    throw new HttpError(409, 'content_conflict', 'A ticket type already uses this name.');
  }
}

function readShow(database: Database.Database, id: string): ShowRow | undefined {
  return database
    .prepare<[string], ShowRow>(
      `SELECT id, slug, city, country, venue, starts_at_local, doors_at_local,
              starts_at_utc, doors_at_utc, time_zone, currency, status,
              presale_at, general_sale_at
       FROM shows WHERE id = ?`,
    )
    .get(id);
}

function getShowOrThrow(database: Database.Database, id: string): ShowRow {
  const show = readShow(database, id);
  if (!show) {
    throw new HttpError(404, 'content_not_found', 'The requested content was not found.');
  }
  return show;
}

function getAlbumOrThrow(database: Database.Database, id: string): AlbumRow {
  const album = database
    .prepare<[string], AlbumRow>(
      `SELECT id, slug, title, released_on, story, cover_image, listen_url,
              sort_order, published
       FROM albums WHERE id = ?`,
    )
    .get(id);
  if (!album) {
    throw new HttpError(404, 'content_not_found', 'The requested content was not found.');
  }
  return album;
}

function ensureSlugAvailable(
  database: Database.Database,
  table: 'shows' | 'albums',
  slug: string,
  exceptId?: string,
): void {
  const conflict = exceptId
    ? database
        .prepare<[string, string], { id: string }>(
          `SELECT id FROM ${table} WHERE slug = ? AND id != ?`,
        )
        .get(slug, exceptId)
    : database
        .prepare<[string], { id: string }>(`SELECT id FROM ${table} WHERE slug = ?`)
        .get(slug);
  if (conflict) {
    throw new HttpError(409, 'content_conflict', 'Another item already uses this address.');
  }
}

function replaceTicketTypes(database: Database.Database, showId: string, input: ShowInput): void {
  const existing = ticketTypesFor(database, showId);
  const requestedIds = new Set(
    input.ticketTypes.flatMap((ticket) => (ticket.id ? [ticket.id] : [])),
  );
  for (const ticket of existing) {
    if (!requestedIds.has(ticket.id)) {
      database.prepare('DELETE FROM ticket_types WHERE id = ?').run(ticket.id);
    }
  }

  const insert = database.prepare(
    `INSERT INTO ticket_types
      (id, show_id, name, description, price_minor, capacity, max_per_order)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
  );
  const update = database.prepare(
    `UPDATE ticket_types
     SET name = ?, description = ?, price_minor = ?, capacity = ?, max_per_order = ?
     WHERE id = ? AND show_id = ?`,
  );
  for (const ticket of input.ticketTypes) {
    if (ticket.id) {
      const result = update.run(
        ticket.name,
        ticket.description,
        ticket.priceMinor,
        ticket.capacity,
        ticket.maxPerOrder,
        ticket.id,
        showId,
      );
      if (result.changes !== 1) {
        throw new HttpError(
          400,
          'invalid_ticket_type',
          'A ticket type does not belong to this show.',
        );
      }
    } else {
      insert.run(
        randomUUID(),
        showId,
        ticket.name,
        ticket.description,
        ticket.priceMinor,
        ticket.capacity,
        ticket.maxPerOrder,
      );
    }
  }
}

function tableExists(database: Database.Database, table: string): boolean {
  return Boolean(
    database
      .prepare<[string], { name: string }>(
        "SELECT name FROM sqlite_master WHERE type = 'table' AND name = ?",
      )
      .get(table),
  );
}

export function listCollection(database: Database.Database, collection: string): unknown[] {
  if (collection === 'shows') {
    const shows = database
      .prepare<[], ShowRow>(
        `SELECT id, slug, city, country, venue, starts_at_local, doors_at_local,
                starts_at_utc, doors_at_utc, time_zone, currency, status,
                presale_at, general_sale_at
         FROM shows ORDER BY starts_at_utc, slug`,
      )
      .all();
    return shows.map((show) => mapShow(database, show));
  }
  if (collection === 'albums') {
    return database
      .prepare<[], AlbumRow>(
        `SELECT id, slug, title, released_on, story, cover_image, listen_url,
                sort_order, published
         FROM albums ORDER BY sort_order, released_on, slug`,
      )
      .all()
      .map(mapAlbum);
  }
  if (collection === 'ticket-types') {
    return database
      .prepare<[], AdminTicketTypeRow>(
        `SELECT ticket_types.id, ticket_types.show_id, shows.slug AS show_slug,
                ticket_types.name, ticket_types.description, ticket_types.price_minor,
                ticket_types.capacity, ticket_types.max_per_order
         FROM ticket_types
         JOIN shows ON shows.id = ticket_types.show_id
         ORDER BY shows.starts_at_utc, shows.slug, ticket_types.rowid`,
      )
      .all()
      .map(mapAdminTicketType);
  }
  throw new HttpError(404, 'collection_not_found', 'The requested collection was not found.');
}

export function createCollection(
  database: Database.Database,
  clock: Clock,
  adminId: string,
  collection: string,
  input: unknown,
): unknown {
  if (collection === 'shows') {
    const parsed = showInputSchema.safeParse(input);
    if (!parsed.success) {
      throw new HttpError(400, 'invalid_request', 'The show contains invalid fields.');
    }
    const show = parsed.data;
    const id = randomUUID();
    database
      .transaction(() => {
        ensureSlugAvailable(database, 'shows', show.slug);
        database
          .prepare(
            `INSERT INTO shows
              (id, slug, city, country, venue, starts_at_local, doors_at_local,
               starts_at_utc, doors_at_utc, time_zone, currency, status,
               presale_at, general_sale_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          )
          .run(
            id,
            show.slug,
            show.city,
            show.country,
            show.venue,
            show.startsAt.replace('T', ' '),
            show.doorsAt.replace('T', ' '),
            localToUtc(show.startsAt, show.timeZone),
            localToUtc(show.doorsAt, show.timeZone),
            show.timeZone,
            show.currency,
            show.status,
            show.presaleAt,
            show.generalSaleAt,
          );
        replaceTicketTypes(database, id, show);
        recordAudit(database, clock, adminId, 'created', 'show', id);
      })
      .immediate();
    return mapShow(database, getShowOrThrow(database, id));
  }

  if (collection === 'albums') {
    const parsed = albumInputSchema.safeParse(input);
    if (!parsed.success) {
      throw new HttpError(400, 'invalid_request', 'The album contains invalid fields.');
    }
    const album = parsed.data;
    const id = randomUUID();
    database
      .transaction(() => {
        ensureSlugAvailable(database, 'albums', album.slug);
        database
          .prepare(
            `INSERT INTO albums
              (id, slug, title, released_on, story, cover_image, listen_url, sort_order, published)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          )
          .run(
            id,
            album.slug,
            album.title,
            album.releasedOn,
            album.story,
            album.coverImage,
            album.listenUrl,
            album.sortOrder,
            album.published ? 1 : 0,
          );
        recordAudit(database, clock, adminId, 'created', 'album', id);
      })
      .immediate();
    return mapAlbum(getAlbumOrThrow(database, id));
  }

  if (collection === 'ticket-types') {
    const parsed = standaloneTicketTypeSchema.safeParse(input);
    if (!parsed.success) {
      throw new HttpError(400, 'invalid_request', 'The ticket type contains invalid fields.');
    }
    const ticket = parsed.data;
    const id = randomUUID();
    database
      .transaction(() => {
        ensureShowExists(database, ticket.showId);
        ensureTicketNameAvailable(database, ticket.showId, ticket.name);
        database
          .prepare(
            `INSERT INTO ticket_types
              (id, show_id, name, description, price_minor, capacity, max_per_order)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
          )
          .run(
            id,
            ticket.showId,
            ticket.name,
            ticket.description,
            ticket.priceMinor,
            ticket.capacity,
            ticket.maxPerOrder,
          );
        recordAudit(database, clock, adminId, 'created', 'ticket_type', id);
      })
      .immediate();
    return mapAdminTicketType(getTicketTypeOrThrow(database, id));
  }

  throw new HttpError(404, 'collection_not_found', 'The requested collection was not found.');
}

export function updateCollection(
  database: Database.Database,
  clock: Clock,
  adminId: string,
  collection: string,
  id: string,
  input: unknown,
): unknown {
  if (collection === 'shows') {
    const parsed = showInputSchema.safeParse(input);
    if (!parsed.success) {
      throw new HttpError(400, 'invalid_request', 'The show contains invalid fields.');
    }
    const show = parsed.data;
    database
      .transaction(() => {
        getShowOrThrow(database, id);
        ensureSlugAvailable(database, 'shows', show.slug, id);
        database
          .prepare(
            `UPDATE shows
             SET slug = ?, city = ?, country = ?, venue = ?, starts_at_local = ?,
                 doors_at_local = ?, starts_at_utc = ?, doors_at_utc = ?, time_zone = ?,
                 currency = ?, status = ?, presale_at = ?, general_sale_at = ?
             WHERE id = ?`,
          )
          .run(
            show.slug,
            show.city,
            show.country,
            show.venue,
            show.startsAt.replace('T', ' '),
            show.doorsAt.replace('T', ' '),
            localToUtc(show.startsAt, show.timeZone),
            localToUtc(show.doorsAt, show.timeZone),
            show.timeZone,
            show.currency,
            show.status,
            show.presaleAt,
            show.generalSaleAt,
            id,
          );
        replaceTicketTypes(database, id, show);
        recordAudit(database, clock, adminId, 'updated', 'show', id);
      })
      .immediate();
    return mapShow(database, getShowOrThrow(database, id));
  }

  if (collection === 'albums') {
    const parsed = albumInputSchema.safeParse(input);
    if (!parsed.success) {
      throw new HttpError(400, 'invalid_request', 'The album contains invalid fields.');
    }
    const album = parsed.data;
    database
      .transaction(() => {
        getAlbumOrThrow(database, id);
        ensureSlugAvailable(database, 'albums', album.slug, id);
        database
          .prepare(
            `UPDATE albums
             SET slug = ?, title = ?, released_on = ?, story = ?, cover_image = ?,
                 listen_url = ?, sort_order = ?, published = ?
             WHERE id = ?`,
          )
          .run(
            album.slug,
            album.title,
            album.releasedOn,
            album.story,
            album.coverImage,
            album.listenUrl,
            album.sortOrder,
            album.published ? 1 : 0,
            id,
          );
        recordAudit(database, clock, adminId, 'updated', 'album', id);
      })
      .immediate();
    return mapAlbum(getAlbumOrThrow(database, id));
  }

  if (collection === 'ticket-types') {
    const parsed = standaloneTicketTypeSchema.safeParse(input);
    if (!parsed.success) {
      throw new HttpError(400, 'invalid_request', 'The ticket type contains invalid fields.');
    }
    const ticket = parsed.data;
    database
      .transaction(() => {
        getTicketTypeOrThrow(database, id);
        ensureShowExists(database, ticket.showId);
        ensureTicketNameAvailable(database, ticket.showId, ticket.name, id);
        database
          .prepare(
            `UPDATE ticket_types
             SET show_id = ?, name = ?, description = ?, price_minor = ?, capacity = ?,
                 max_per_order = ?
             WHERE id = ?`,
          )
          .run(
            ticket.showId,
            ticket.name,
            ticket.description,
            ticket.priceMinor,
            ticket.capacity,
            ticket.maxPerOrder,
            id,
          );
        recordAudit(database, clock, adminId, 'updated', 'ticket_type', id);
      })
      .immediate();
    return mapAdminTicketType(getTicketTypeOrThrow(database, id));
  }

  throw new HttpError(404, 'collection_not_found', 'The requested collection was not found.');
}

export function deleteCollection(
  database: Database.Database,
  clock: Clock,
  adminId: string,
  collection: string,
  id: string,
): void {
  if (collection === 'shows') {
    database
      .transaction(() => {
        getShowOrThrow(database, id);
        const ticketTypes = database
          .prepare<[string], { count: number }>(
            'SELECT COUNT(*) AS count FROM ticket_types WHERE show_id = ?',
          )
          .get(id)?.count;
        const hasOrders =
          tableExists(database, 'orders') &&
          Boolean(
            database.prepare<[string]>('SELECT 1 FROM orders WHERE show_id = ? LIMIT 1').get(id),
          );
        if ((ticketTypes ?? 0) > 0 || hasOrders) {
          throw new HttpError(409, 'content_in_use', 'Remove dependent tickets or orders first.');
        }
        database.prepare('DELETE FROM shows WHERE id = ?').run(id);
        recordAudit(database, clock, adminId, 'deleted', 'show', id);
      })
      .immediate();
    return;
  }
  if (collection === 'albums') {
    database
      .transaction(() => {
        getAlbumOrThrow(database, id);
        const hasSongs =
          tableExists(database, 'songs') &&
          Boolean(
            database.prepare<[string]>('SELECT 1 FROM songs WHERE album_id = ? LIMIT 1').get(id),
          );
        if (hasSongs) {
          throw new HttpError(409, 'content_in_use', 'Remove dependent songs first.');
        }
        database.prepare('DELETE FROM albums WHERE id = ?').run(id);
        recordAudit(database, clock, adminId, 'deleted', 'album', id);
      })
      .immediate();
    return;
  }
  if (collection === 'ticket-types') {
    database
      .transaction(() => {
        getTicketTypeOrThrow(database, id);
        const hasOrders =
          tableExists(database, 'order_items') &&
          Boolean(
            database
              .prepare<[string]>('SELECT 1 FROM order_items WHERE ticket_type_id = ? LIMIT 1')
              .get(id),
          );
        if (hasOrders) {
          throw new HttpError(
            409,
            'content_in_use',
            'Tickets have been ordered and cannot be removed.',
          );
        }
        database.prepare('DELETE FROM ticket_types WHERE id = ?').run(id);
        recordAudit(database, clock, adminId, 'deleted', 'ticket_type', id);
      })
      .immediate();
    return;
  }
  throw new HttpError(404, 'collection_not_found', 'The requested collection was not found.');
}
