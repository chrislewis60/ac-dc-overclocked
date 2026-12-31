import { randomUUID } from 'node:crypto';
import { resolve } from 'node:path';
import Database from 'better-sqlite3';
import request from 'supertest';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { loadConfig } from '../../src/config.js';
import { runMigrations } from '../../src/db/migrate.js';
import { hashPassword } from '../../src/admin/passwords.js';
import { createApp } from '../../src/http/app.js';

describe('admin content collections', () => {
  const databases: Database.Database[] = [];
  const email = 'admin@example.test';
  const password = 'correct horse battery staple';
  let passwordHash: string;

  beforeAll(async () => {
    passwordHash = await hashPassword(password);
  });

  afterEach(() => {
    for (const database of databases.splice(0)) {
      database.close();
    }
  });

  async function createAdminApp() {
    const database = new Database(':memory:');
    databases.push(database);
    runMigrations(database, resolve('apps/api/src/db/migrations'));
    database
      .prepare(
        `INSERT INTO admins (id, email, email_key, password_hash)
         VALUES (?, ?, ?, ?)`,
      )
      .run(randomUUID(), email, email, passwordHash);
    const config = loadConfig({
      NODE_ENV: 'test',
      SESSION_SECRET: 's'.repeat(40),
      TOKEN_SECRET: 't'.repeat(40),
      ALLOW_INSECURE_COOKIES: 'true',
    });
    const app = createApp({ config, database });
    const signedIn = await request(app)
      .post('/api/admin/session')
      .set('Origin', config.appOrigin)
      .send({ email, password });
    expect(signedIn.status).toBe(204);
    return {
      app,
      database,
      cookie: signedIn.headers['set-cookie']?.[0]?.split(';')[0] ?? '',
      origin: config.appOrigin,
    };
  }

  it('creates and lists shows with ticket types and writes an audit entry', async () => {
    const { app, database, cookie, origin } = await createAdminApp();
    const created = await request(app)
      .post('/api/admin/shows')
      .set('Origin', origin)
      .set('Cookie', cookie)
      .send({
        slug: 'glasgow',
        city: 'Glasgow',
        country: 'GB',
        venue: 'The Boiler Yard',
        startsAt: '2027-03-12T19:30',
        doorsAt: '2027-03-12T18:30',
        timeZone: 'Europe/London',
        currency: 'GBP',
        status: 'draft',
        presaleAt: null,
        generalSaleAt: '2027-03-01T09:00:00.000Z',
        ticketTypes: [
          {
            name: 'Standing',
            description: 'General admission',
            priceMinor: 3500,
            capacity: 100,
            maxPerOrder: 6,
          },
          {
            name: 'Balcony',
            description: 'Reserved seating',
            priceMinor: 4200,
            capacity: 40,
            maxPerOrder: 4,
          },
        ],
      });

    expect(created.status).toBe(201);
    expect(created.body).toMatchObject({
      slug: 'glasgow',
      status: 'draft',
      ticketTypes: [
        { name: 'Standing', priceMinor: 3500, capacity: 100 },
        { name: 'Balcony', priceMinor: 4200, capacity: 40 },
      ],
    });
    const listed = await request(app).get('/api/admin/shows').set('Cookie', cookie);
    expect(listed.status).toBe(200);
    expect(listed.body).toHaveLength(1);
    expect(listed.body[0].status).toBe('draft');
    expect(database.prepare('SELECT action, entity_type FROM audit_log').get()).toMatchObject({
      action: 'created',
      entity_type: 'show',
    });
  });

  it('rejects invalid show fields and refuses deletion while ticket types depend on it', async () => {
    const { app, cookie, origin } = await createAdminApp();
    const invalid = await request(app)
      .post('/api/admin/shows')
      .set('Origin', origin)
      .set('Cookie', cookie)
      .send({
        slug: 'Invalid Slug',
        city: 'Glasgow',
        country: 'GB',
        venue: 'The Boiler Yard',
        startsAt: '2027-03-12T19:30',
        doorsAt: '2027-03-12T20:30',
        timeZone: 'Not/A-Timezone',
        currency: 'GBP',
        status: 'published',
        ticketTypes: [],
      });
    expect(invalid.status).toBe(400);

    const invalidTicketType = await request(app)
      .post('/api/admin/ticket-types')
      .set('Origin', origin)
      .set('Cookie', cookie)
      .send({
        showId: randomUUID(),
        name: 'Standing',
        description: '',
        priceMinor: 99,
        capacity: 0,
        maxPerOrder: 11,
      });
    expect(invalidTicketType.status).toBe(400);

    const invalidAlbum = await request(app)
      .post('/api/admin/albums')
      .set('Origin', origin)
      .set('Cookie', cookie)
      .send({
        slug: 'invalid-album',
        title: 'Invalid',
        releasedOn: '2027-02-30',
        story: 'Invalid image path.',
        coverImage: 'https://images.example.test/cover.webp',
        listenUrl: null,
        sortOrder: 0,
        published: false,
      });
    expect(invalidAlbum.status).toBe(400);

    const created = await request(app)
      .post('/api/admin/shows')
      .set('Origin', origin)
      .set('Cookie', cookie)
      .send({
        slug: 'glasgow',
        city: 'Glasgow',
        country: 'GB',
        venue: 'The Boiler Yard',
        startsAt: '2027-03-12T19:30',
        doorsAt: '2027-03-12T18:30',
        timeZone: 'Europe/London',
        currency: 'GBP',
        status: 'draft',
        presaleAt: null,
        generalSaleAt: null,
        ticketTypes: [
          {
            name: 'Standing',
            description: '',
            priceMinor: 3500,
            capacity: 100,
            maxPerOrder: 6,
          },
        ],
      });
    expect(created.status).toBe(201);

    const deleted = await request(app)
      .delete(`/api/admin/shows/${created.body.id}`)
      .set('Origin', origin)
      .set('Cookie', cookie);
    expect(deleted.status).toBe(409);
  });

  it('creates and updates an album', async () => {
    const { app, cookie, origin } = await createAdminApp();
    const created = await request(app)
      .post('/api/admin/albums')
      .set('Origin', origin)
      .set('Cookie', cookie)
      .send({
        slug: 'cold-boot',
        title: 'Cold Boot',
        releasedOn: '2027-01-10',
        story: 'The debut record.',
        coverImage: '/images/cold-boot.webp',
        listenUrl: null,
        sortOrder: 0,
        published: true,
      });
    expect(created.status).toBe(201);

    const updated = await request(app)
      .put(`/api/admin/albums/${created.body.id}`)
      .set('Origin', origin)
      .set('Cookie', cookie)
      .send({
        slug: 'cold-boot',
        title: 'Cold Boot (Remastered)',
        releasedOn: '2027-01-10',
        story: 'The remastered debut record.',
        coverImage: '/images/cold-boot.webp',
        listenUrl: 'https://music.example.test/cold-boot',
        sortOrder: 1,
        published: true,
      });
    expect(updated.status).toBe(200);
    expect(updated.body.title).toBe('Cold Boot (Remastered)');
  });

  it('converts venue-local times and rejects a time inside the daylight-saving gap', async () => {
    const { app, database, cookie, origin } = await createAdminApp();
    const created = await request(app)
      .post('/api/admin/shows')
      .set('Origin', origin)
      .set('Cookie', cookie)
      .send({
        slug: 'spring-show',
        city: 'London',
        country: 'GB',
        venue: 'The Boiler Yard',
        startsAt: '2027-03-28T19:30',
        doorsAt: '2027-03-28T18:30',
        timeZone: 'Europe/London',
        currency: 'GBP',
        status: 'draft',
        presaleAt: null,
        generalSaleAt: null,
        ticketTypes: [],
      });
    expect(created.status).toBe(201);
    expect(
      database
        .prepare<[string], { starts_at_utc: string }>(
          'SELECT starts_at_utc FROM shows WHERE id = ?',
        )
        .get(created.body.id),
    ).toEqual({ starts_at_utc: '2027-03-28T18:30:00.000Z' });

    const invalidLocalTime = await request(app)
      .post('/api/admin/shows')
      .set('Origin', origin)
      .set('Cookie', cookie)
      .send({
        slug: 'invalid-local-time',
        city: 'London',
        country: 'GB',
        venue: 'The Boiler Yard',
        startsAt: '2027-03-28T03:30',
        doorsAt: '2027-03-28T01:30',
        timeZone: 'Europe/London',
        currency: 'GBP',
        status: 'draft',
        presaleAt: null,
        generalSaleAt: null,
        ticketTypes: [],
      });
    expect(invalidLocalTime.status).toBe(400);
    expect(invalidLocalTime.body.code).toBe('invalid_local_time');
  });

  it('manages a ticket type through its collection route', async () => {
    const { app, cookie, origin } = await createAdminApp();
    const show = await request(app)
      .post('/api/admin/shows')
      .set('Origin', origin)
      .set('Cookie', cookie)
      .send({
        slug: 'leeds',
        city: 'Leeds',
        country: 'GB',
        venue: 'The Boiler Yard',
        startsAt: '2027-03-12T19:30',
        doorsAt: '2027-03-12T18:30',
        timeZone: 'Europe/London',
        currency: 'GBP',
        status: 'draft',
        presaleAt: null,
        generalSaleAt: null,
        ticketTypes: [],
      });
    expect(show.status).toBe(201);

    const created = await request(app)
      .post('/api/admin/ticket-types')
      .set('Origin', origin)
      .set('Cookie', cookie)
      .send({
        showId: show.body.id,
        name: 'Standing',
        description: 'General admission',
        priceMinor: 3500,
        capacity: 100,
        maxPerOrder: 6,
      });
    expect(created.status).toBe(201);
    expect(created.body).toMatchObject({ showId: show.body.id, name: 'Standing' });

    const listed = await request(app).get('/api/admin/ticket-types').set('Cookie', cookie);
    expect(listed.status).toBe(200);
    expect(listed.body).toHaveLength(1);

    const updated = await request(app)
      .put(`/api/admin/ticket-types/${created.body.id}`)
      .set('Origin', origin)
      .set('Cookie', cookie)
      .send({
        showId: show.body.id,
        name: 'Standing',
        description: 'At the front',
        priceMinor: 3700,
        capacity: 90,
        maxPerOrder: 5,
      });
    expect(updated.status).toBe(200);
    expect(updated.body).toMatchObject({ priceMinor: 3700, capacity: 90, maxPerOrder: 5 });
  });
});
