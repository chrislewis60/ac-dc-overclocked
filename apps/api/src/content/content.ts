import type Database from 'better-sqlite3';
import type { AppConfig } from '../config.js';
import type { Clock } from '../services/clock.js';
import { calculateSaleState } from './saleState.js';

interface ShowRow {
  id: string;
  slug: string;
  city: string;
  country: string;
  venue: string;
  starts_at_local: string;
  doors_at_local: string;
  starts_at_utc: string;
  time_zone: string;
  currency: 'GBP' | 'EUR';
  status: 'draft' | 'published' | 'cancelled';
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

interface AlbumRow {
  slug: string;
  title: string;
  released_on: string;
  story: string;
  cover_image: string;
  listen_url: string | null;
}

function tableExists(database: Database.Database, name: string): boolean {
  return Boolean(
    database
      .prepare<[string], { name: string }>(
        "SELECT name FROM sqlite_master WHERE type = 'table' AND name = ?",
      )
      .get(name),
  );
}

function getAvailable(database: Database.Database, ticketTypeId: string, capacity: number): number {
  if (!tableExists(database, 'orders') || !tableExists(database, 'order_items')) {
    return capacity;
  }

  const pending =
    database
      .prepare<[string], { quantity: number }>(
        `SELECT COALESCE(SUM(items.quantity), 0) AS quantity
       FROM order_items items
       JOIN orders ON orders.id = items.order_id
       WHERE items.ticket_type_id = ? AND orders.status = 'pending'`,
      )
      .get(ticketTypeId)?.quantity ?? 0;
  const sold = tableExists(database, 'tickets')
    ? (database
        .prepare<[string], { quantity: number }>(
          `SELECT COUNT(*) AS quantity FROM tickets
           WHERE ticket_type_id = ? AND status IN ('valid', 'admitted')`,
        )
        .get(ticketTypeId)?.quantity ?? 0)
    : 0;
  return Math.max(0, capacity - pending - sold);
}

function mapShow(database: Database.Database, show: ShowRow, clock: Clock) {
  const ticketTypes = database
    .prepare<[string], TicketTypeRow>(
      `SELECT id, name, description, price_minor, capacity, max_per_order
       FROM ticket_types WHERE show_id = ? ORDER BY rowid`,
    )
    .all(show.id)
    .map((ticketType) => {
      const left = getAvailable(database, ticketType.id, ticketType.capacity);
      const availability = left === 0 ? 'sold_out' : left <= 5 ? 'low' : 'available';
      return {
        id: ticketType.id,
        name: ticketType.name,
        description: ticketType.description,
        priceMinor: ticketType.price_minor,
        maxPerOrder: ticketType.max_per_order,
        availability,
        ...(availability === 'low' ? { left } : {}),
      };
    });
  const available = ticketTypes.reduce(
    (total, type) => total + (type.availability === 'sold_out' ? 0 : (type.left ?? 6)),
    0,
  );
  const saleState = calculateSaleState(
    {
      status: show.status,
      startsAt: new Date(show.starts_at_utc),
      presaleAt: show.presale_at ? new Date(show.presale_at) : null,
      generalSaleAt: show.general_sale_at ? new Date(show.general_sale_at) : null,
      available,
    },
    clock.now(),
  );
  return {
    slug: show.slug,
    city: show.city,
    country: show.country,
    venue: show.venue,
    startsAt: show.starts_at_local,
    doorsAt: show.doors_at_local,
    timeZone: show.time_zone,
    currency: show.currency,
    saleState,
    presaleAt: show.presale_at,
    generalSaleAt: show.general_sale_at,
    ticketTypes,
  };
}

function getPublicShows(database: Database.Database, clock: Clock) {
  const shows = database
    .prepare<[], ShowRow>(
      `SELECT id, slug, city, country, venue, starts_at_local, doors_at_local,
              starts_at_utc, time_zone, currency, status, presale_at, general_sale_at
       FROM shows
       WHERE status IN ('published', 'cancelled')
       ORDER BY starts_at_utc, slug`,
    )
    .all();
  return shows.map((show) => mapShow(database, show, clock));
}

function getCities(database: Database.Database) {
  if (!tableExists(database, 'cities')) {
    return [];
  }
  return database
    .prepare(
      `SELECT cities.id, cities.name, cities.country, cities.status, shows.slug AS show_slug,
              COUNT(CASE WHEN city_votes.status = 'confirmed' THEN 1 END) AS votes
       FROM cities
       LEFT JOIN shows ON shows.id = cities.show_id
       LEFT JOIN city_votes ON city_votes.city_id = cities.id
       WHERE cities.status != 'hidden'
       GROUP BY cities.id
       ORDER BY cities.name`,
    )
    .all()
    .map((row) => {
      const city = row as {
        id: string;
        name: string;
        country: string;
        status: 'open' | 'booked';
        show_slug: string | null;
        votes: number;
      };
      return {
        id: city.id,
        name: city.name,
        country: city.country,
        status: city.status,
        votes: city.votes,
        showSlug: city.show_slug,
      };
    });
}

function getChatEnabled(database: Database.Database): boolean {
  if (!tableExists(database, 'settings')) {
    return false;
  }
  const setting = database
    .prepare<[], { value: string }>("SELECT value FROM settings WHERE key = 'chat_enabled'")
    .get();
  return setting?.value === 'true';
}

export function getSiteContent(database: Database.Database, config: AppConfig, clock: Clock) {
  const albums = database
    .prepare<[], AlbumRow>(
      `SELECT slug, title, released_on, story, cover_image, listen_url
       FROM albums WHERE published = 1 ORDER BY sort_order, released_on DESC`,
    )
    .all()
    .map((album) => ({
      slug: album.slug,
      title: album.title,
      releasedOn: album.released_on,
      story: album.story,
      coverImage: album.cover_image,
      listenUrl: album.listen_url,
    }));

  return {
    shows: getPublicShows(database, clock),
    albums,
    cities: getCities(database),
    chatEnabled: getChatEnabled(database),
    paymentsMode: config.payments === 'stripe' ? 'test' : 'fake',
  };
}

export function getShowContent(
  database: Database.Database,
  slug: string,
  clock: Clock,
): ReturnType<typeof mapShow> | undefined {
  const show = database
    .prepare<[string], ShowRow>(
      `SELECT id, slug, city, country, venue, starts_at_local, doors_at_local,
              starts_at_utc, time_zone, currency, status, presale_at, general_sale_at
       FROM shows WHERE slug = ? AND status IN ('published', 'cancelled')`,
    )
    .get(slug);
  return show ? mapShow(database, show, clock) : undefined;
}
