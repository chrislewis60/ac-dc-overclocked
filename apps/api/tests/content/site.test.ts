import Database from 'better-sqlite3';
import request from 'supertest';
import { afterEach, describe, expect, it } from 'vitest';
import { loadConfig } from '../../src/config.js';
import { createApp } from '../../src/http/app.js';
import { assertContractResponse } from '../support/contract.js';

describe('public site content API', () => {
  const databases: Database.Database[] = [];

  afterEach(() => {
    for (const database of databases.splice(0)) {
      database.close();
    }
  });

  function createContentApp() {
    const database = new Database(':memory:');
    databases.push(database);
    database.exec(`
      CREATE TABLE shows (
        id TEXT PRIMARY KEY,
        slug TEXT NOT NULL UNIQUE,
        city TEXT NOT NULL,
        country TEXT NOT NULL,
        venue TEXT NOT NULL,
        starts_at_local TEXT NOT NULL,
        doors_at_local TEXT NOT NULL,
        starts_at_utc TEXT NOT NULL,
        doors_at_utc TEXT NOT NULL,
        time_zone TEXT NOT NULL,
        currency TEXT NOT NULL,
        status TEXT NOT NULL,
        presale_at TEXT,
        general_sale_at TEXT
      );
      CREATE TABLE ticket_types (
        id TEXT PRIMARY KEY,
        show_id TEXT NOT NULL,
        name TEXT NOT NULL,
        description TEXT NOT NULL,
        price_minor INTEGER NOT NULL,
        capacity INTEGER NOT NULL,
        max_per_order INTEGER NOT NULL,
        UNIQUE (show_id, name)
      );
      CREATE TABLE albums (
        id TEXT PRIMARY KEY,
        slug TEXT NOT NULL UNIQUE,
        title TEXT NOT NULL,
        released_on TEXT NOT NULL,
        story TEXT NOT NULL,
        cover_image TEXT NOT NULL,
        listen_url TEXT,
        sort_order INTEGER NOT NULL,
        published INTEGER NOT NULL
      );
    `);
    const config = loadConfig({
      NODE_ENV: 'test',
      SESSION_SECRET: 's'.repeat(40),
      TOKEN_SECRET: 't'.repeat(40),
    });
    return { app: createApp({ config, database }), database };
  }

  it('returns published content in the OpenAPI shape and hides drafts', async () => {
    const { app, database } = createContentApp();
    database
      .prepare(
        `INSERT INTO shows
          (id, slug, city, country, venue, starts_at_local, doors_at_local,
           starts_at_utc, doors_at_utc, time_zone, currency, status, general_sale_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(
        'show-1',
        'glasgow-2027',
        'Glasgow',
        'GB',
        'The Boiler Yard',
        '2027-03-12T19:30',
        '2027-03-12T18:30',
        '2027-03-12T19:30:00.000Z',
        '2027-03-12T18:30:00.000Z',
        'Europe/London',
        'GBP',
        'published',
        '2027-02-01T10:00:00.000Z',
      );
    database
      .prepare(
        `INSERT INTO shows
          (id, slug, city, country, venue, starts_at_local, doors_at_local,
           starts_at_utc, doors_at_utc, time_zone, currency, status, general_sale_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(
        'show-draft',
        'draft-show',
        'Leeds',
        'GB',
        'Unannounced venue',
        '2027-04-01T19:30',
        '2027-04-01T18:30',
        '2027-04-01T19:30:00.000Z',
        '2027-04-01T18:30:00.000Z',
        'Europe/London',
        'GBP',
        'draft',
        '2027-03-01T10:00:00.000Z',
      );
    database
      .prepare(
        `INSERT INTO ticket_types
          (id, show_id, name, description, price_minor, capacity, max_per_order)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(
        'e94ef96d-87c3-4901-817a-01118a8c39f1',
        'show-1',
        'Standing',
        'General admission',
        3800,
        100,
        6,
      );
    const insertAlbum = database.prepare(
      `INSERT INTO albums
          (id, slug, title, released_on, story, cover_image, listen_url, sort_order, published)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    );
    insertAlbum.run(
      'album-1',
      'cold-boot',
      'Cold Boot',
      '2017-05-12',
      'Sample story',
      'cover.webp',
      null,
      1,
      1,
    );
    insertAlbum.run(
      'album-draft',
      'hidden-record',
      'Hidden Record',
      '2028-01-01',
      'Draft',
      'draft.webp',
      null,
      2,
      0,
    );

    const response = await request(app).get('/api/site');

    expect(response.status).toBe(200);
    assertContractResponse('get', '/site', 200, response.body);
    expect(response.body.shows.map((show: { slug: string }) => show.slug)).toEqual([
      'glasgow-2027',
    ]);
    expect(response.body.albums.map((album: { slug: string }) => album.slug)).toEqual([
      'cold-boot',
    ]);
  });

  it('returns an empty tour and a not-found problem for an unknown show', async () => {
    const { app } = createContentApp();
    const site = await request(app).get('/api/site');
    const missing = await request(app).get('/api/shows/unknown-show');

    expect(site.status).toBe(200);
    expect(site.body.shows).toEqual([]);
    expect(missing.status).toBe(404);
    expect(missing.body.code).toBe('show_not_found');
  });
});
