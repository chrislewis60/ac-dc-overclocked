import { createHmac } from 'node:crypto';
import { resolve } from 'node:path';
import Database from 'better-sqlite3';
import request from 'supertest';
import { afterEach, describe, expect, it } from 'vitest';
import { loadConfig } from '../../src/config.js';
import { runMigrations } from '../../src/db/migrate.js';
import { createApp } from '../../src/http/app.js';
import { createSignedTokenService } from '../../src/http/signedTokens.js';
import { FakeClock } from '../../src/services/clock.js';

describe('mailing list API', () => {
  const databases: Database.Database[] = [];
  const start = new Date('2026-12-31T20:00:00.000Z');
  const tokenSecret = 't'.repeat(40);
  const sessionSecret = 's'.repeat(40);

  afterEach(() => {
    for (const database of databases.splice(0)) {
      database.close();
    }
  });

  function createSubscriberApp() {
    const database = new Database(':memory:');
    databases.push(database);
    runMigrations(database, resolve('apps/api/src/db/migrations'));
    const clock = new FakeClock(start);
    const config = loadConfig({
      NODE_ENV: 'test',
      SESSION_SECRET: sessionSecret,
      TOKEN_SECRET: tokenSecret,
    });
    return {
      app: createApp({ config, database, clock }),
      database,
      clock,
      tokens: createSignedTokenService({ currentSecret: tokenSecret, now: () => clock.now() }),
    };
  }

  function subscribe(app: ReturnType<typeof createSubscriberApp>['app'], email: string) {
    return request(app)
      .post('/api/subscribers')
      .set('Origin', 'http://localhost:5173')
      .send({ email, consent: true });
  }

  it('records consent and gives the same reply for new and known addresses', async () => {
    const { app, database, tokens } = createSubscriberApp();
    const created = await subscribe(app, 'Fan@example.test');
    expect(created.status, JSON.stringify(created.body)).toBe(202);
    const subscriber = database
      .prepare('SELECT id, status, consent_version, consented_at FROM subscribers')
      .get() as
      { id: string; status: string; consent_version: string; consented_at: string } | undefined;
    expect(subscriber).toBeDefined();
    const confirmation = tokens.sign(
      { subscriberId: subscriber!.id },
      'subscriber-confirm',
      60 * 60 * 24 * 7,
    );
    await request(app)
      .post('/api/subscribers/confirm')
      .set('Origin', 'http://localhost:5173')
      .set('Authorization', `Bearer ${confirmation}`)
      .send({});
    const known = await subscribe(app, 'fan@example.test');

    expect(created.status).toBe(202);
    expect(known.status).toBe(created.status);
    expect(known.body).toEqual(created.body);
    expect(subscriber).toMatchObject({
      status: 'pending',
      consent_version: 'marketing-v1',
      consented_at: start.toISOString(),
    });
    expect(database.prepare('SELECT COUNT(*) AS count FROM email_queue').get()).toEqual({
      count: 1,
    });
  });

  it('confirms and unsubscribes safely when links are repeated', async () => {
    const { app, database, tokens } = createSubscriberApp();
    await subscribe(app, 'fan@example.test');
    const subscriber = database
      .prepare<[string], { id: string }>('SELECT id FROM subscribers WHERE email_key = ?')
      .get('fan@example.test');
    expect(subscriber).toBeDefined();
    const confirmation = tokens.sign(
      { subscriberId: subscriber!.id },
      'subscriber-confirm',
      60 * 60 * 24 * 7,
    );

    for (let index = 0; index < 2; index += 1) {
      const response = await request(app)
        .post('/api/subscribers/confirm')
        .set('Origin', 'http://localhost:5173')
        .set('Authorization', `Bearer ${confirmation}`)
        .send({});
      expect(response.status).toBe(204);
    }
    expect(database.prepare('SELECT status FROM subscribers').get()).toEqual({ status: 'active' });

    const unsubscribe = tokens.sign(
      { subscriberId: subscriber!.id },
      'unsubscribe',
      60 * 60 * 24 * 365,
    );
    for (let index = 0; index < 2; index += 1) {
      const response = await request(app)
        .post('/api/subscribers/unsubscribe')
        .set('Origin', 'http://localhost:5173')
        .set('Authorization', `Bearer ${unsubscribe}`)
        .send({});
      expect(response.status).toBe(204);
    }
    expect(database.prepare('SELECT status FROM subscribers').get()).toEqual({
      status: 'unsubscribed',
    });
  });

  it('refuses expired links and clears suppression only after a valid confirmation', async () => {
    const { app, database, clock, tokens } = createSubscriberApp();
    const emailKey = 'fan@example.test';
    const emailHash = createHmac('sha256', tokenSecret).update(emailKey).digest('hex');
    database
      .prepare('INSERT INTO suppressed_emails (email_hash, created_at) VALUES (?, ?)')
      .run(emailHash, start.toISOString());
    await subscribe(app, emailKey);
    const subscriber = database
      .prepare<[string], { id: string }>('SELECT id FROM subscribers WHERE email_key = ?')
      .get(emailKey);
    expect(subscriber).toBeDefined();
    const expired = tokens.sign({ subscriberId: subscriber!.id }, 'subscriber-confirm', 1);
    clock.advance(1_000);

    const expiredResponse = await request(app)
      .post('/api/subscribers/confirm')
      .set('Origin', 'http://localhost:5173')
      .set('Authorization', `Bearer ${expired}`)
      .send({});
    expect(expiredResponse.status).toBe(401);
    expect(database.prepare('SELECT COUNT(*) AS count FROM suppressed_emails').get()).toEqual({
      count: 1,
    });

    const valid = tokens.sign(
      { subscriberId: subscriber!.id },
      'subscriber-confirm',
      60 * 60 * 24 * 7,
    );
    const confirmed = await request(app)
      .post('/api/subscribers/confirm')
      .set('Origin', 'http://localhost:5173')
      .set('Authorization', `Bearer ${valid}`)
      .send({});
    expect(confirmed.status).toBe(204);
    expect(database.prepare('SELECT COUNT(*) AS count FROM suppressed_emails').get()).toEqual({
      count: 0,
    });
  });
});
