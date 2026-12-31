import { randomUUID } from 'node:crypto';
import type Database from 'better-sqlite3';

const albums = [
  {
    slug: 'cold-boot',
    title: 'Cold Boot',
    releasedOn: '2017-06-16',
    story:
      'Sample content: Cut in one night in a lock-up on borrowed electricity. The first album to credit a fuse box as producer.',
    coverImage:
      '/images/chrislewis60_Use_the_supplied_mugshot_photo_as_the_reference__160e7369-a0b6-4d3c-ad59-4a1b78dcd78d_3-480.webp',
  },
  {
    slug: 'thermal-throttle',
    title: 'Thermal Throttle',
    releasedOn: '2019-09-20',
    story:
      'Sample content: Every track runs one beat per minute faster than the last, until the tape gives up.',
    coverImage:
      '/images/chrislewis60_Use_the_supplied_mugshot_photo_as_the_reference__43a9459f-2739-4e55-bfe9-5794a5bba375_1-480.webp',
  },
  {
    slug: 'kernel-panic',
    title: 'Kernel Panic',
    releasedOn: '2022-04-08',
    story: 'Sample content: Crashes halfway through, on purpose, then restarts in a different key.',
    coverImage:
      '/images/chrislewis60_Use_the_supplied_mugshot_photo_as_the_reference__c7cdb048-bb78-4081-9a74-5cdc1ab7cd67_2-480.webp',
  },
  {
    slug: 'eleven-gigahertz',
    title: 'Eleven Gigahertz',
    releasedOn: '2026-10-16',
    story:
      'Sample content: Four amps, one microphone, no second takes. The one your neighbours already know.',
    coverImage:
      '/images/chrislewis60_Use_the_supplied_mugshot_photo_as_the_reference__c7cdb048-bb78-4081-9a74-5cdc1ab7cd67_0-480.webp',
  },
];

const shows = [
  {
    slug: 'glasgow',
    city: 'Glasgow',
    country: 'GB',
    venue: 'The Boiler Yard',
    date: '2027-03-12',
    timeZone: 'Europe/London',
    currency: 'GBP',
    startsAtUtc: '2027-03-12T19:30:00.000Z',
    doorsAtUtc: '2027-03-12T18:30:00.000Z',
    prices: [5500, 3800, 4500],
    capacities: [24, 180, 60],
  },
  {
    slug: 'manchester',
    city: 'Manchester',
    country: 'GB',
    venue: 'Loom Street Hall',
    date: '2027-03-14',
    timeZone: 'Europe/London',
    currency: 'GBP',
    startsAtUtc: '2027-03-14T19:30:00.000Z',
    doorsAtUtc: '2027-03-14T18:30:00.000Z',
    prices: [5500, 3800, 4500],
    capacities: [1, 1, 1],
  },
  {
    slug: 'london',
    city: 'London',
    country: 'GB',
    venue: 'Substation Nine',
    date: '2027-03-19',
    timeZone: 'Europe/London',
    currency: 'GBP',
    startsAtUtc: '2027-03-19T19:30:00.000Z',
    doorsAtUtc: '2027-03-19T18:30:00.000Z',
    prices: [5500, 3800, 4500],
    capacities: [1, 96, 3],
  },
  {
    slug: 'paris',
    city: 'Paris',
    country: 'FR',
    venue: 'Salle Tonnerre',
    date: '2027-03-23',
    timeZone: 'Europe/Paris',
    currency: 'EUR',
    startsAtUtc: '2027-03-23T18:30:00.000Z',
    doorsAtUtc: '2027-03-23T17:30:00.000Z',
    prices: [5500, 3800, 4500],
    capacities: [40, 210, 75],
  },
  {
    slug: 'amsterdam',
    city: 'Amsterdam',
    country: 'NL',
    venue: 'De Zekering',
    date: '2027-03-25',
    timeZone: 'Europe/Amsterdam',
    currency: 'EUR',
    startsAtUtc: '2027-03-25T18:30:00.000Z',
    doorsAtUtc: '2027-03-25T17:30:00.000Z',
    prices: [5500, 3800, 4500],
    capacities: [12, 150, 48],
  },
  {
    slug: 'berlin',
    city: 'Berlin',
    country: 'DE',
    venue: 'Halle Starkstrom',
    date: '2027-03-27',
    timeZone: 'Europe/Berlin',
    currency: 'EUR',
    startsAtUtc: '2027-03-27T18:30:00.000Z',
    doorsAtUtc: '2027-03-27T17:30:00.000Z',
    prices: [5500, 3800, 4500],
    capacities: [31, 240, 80],
  },
];

const ticketNames = ['The Pit', 'The Floor', 'The Balcony'];
const ticketDescriptions = [
  'Sample content: Standing at the front.',
  'Sample content: General standing.',
  'Sample content: Seated with a clear view.',
];

export function seedSampleContent(database: Database.Database): void {
  database
    .transaction(() => {
      const insertAlbum = database.prepare(
        `INSERT OR IGNORE INTO albums
          (id, slug, title, released_on, story, cover_image, sort_order, published)
         VALUES (?, ?, ?, ?, ?, ?, ?, 1)`,
      );
      albums.forEach((album, index) => {
        insertAlbum.run(
          randomUUID(),
          album.slug,
          album.title,
          album.releasedOn,
          album.story,
          album.coverImage,
          index,
        );
      });

      const insertShow = database.prepare(
        `INSERT OR IGNORE INTO shows
          (id, slug, city, country, venue, starts_at_local, doors_at_local,
           starts_at_utc, doors_at_utc, time_zone, currency, status,
           presale_at, general_sale_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'published', ?, ?)`,
      );
      const findShow = database.prepare<[string], { id: string }>(
        'SELECT id FROM shows WHERE slug = ?',
      );
      const insertTicketType = database.prepare(
        `INSERT OR IGNORE INTO ticket_types
          (id, show_id, name, description, price_minor, capacity, max_per_order)
         VALUES (?, ?, ?, ?, ?, ?, 6)`,
      );
      for (const show of shows) {
        insertShow.run(
          randomUUID(),
          show.slug,
          show.city,
          show.country,
          show.venue,
          `${show.date} 19:30`,
          `${show.date} 18:30`,
          show.startsAtUtc,
          show.doorsAtUtc,
          show.timeZone,
          show.currency,
          '2025-12-01T09:00:00.000Z',
          '2025-12-08T09:00:00.000Z',
        );
        const showId = findShow.get(show.slug)!.id;
        show.prices.forEach((price, index) => {
          insertTicketType.run(
            randomUUID(),
            showId,
            ticketNames[index],
            ticketDescriptions[index],
            price,
            show.capacities[index],
          );
        });
      }
    })
    .immediate();
}
