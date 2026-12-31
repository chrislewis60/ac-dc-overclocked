import { createHmac, randomUUID } from 'node:crypto';
import { resolve } from 'node:path';
import Database from 'better-sqlite3';
import request from 'supertest';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { loadConfig } from '../../src/config.js';
import { runMigrations } from '../../src/db/migrate.js';
import { hashPassword } from '../../src/admin/passwords.js';
import { createApp } from '../../src/http/app.js';

describe('admin subscriber data', () => {
  const databases: Database.Database[] = [];
  const email = 'admin@example.test';
  const password = 'correct horse battery staple';
  const tokenSecret = 't'.repeat(40);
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
      TOKEN_SECRET: tokenSecret,
      ALLOW_INSECURE_COOKIES: 'true',
    });
    const app = createApp({ config, database });
    const signedIn = await request(app)
      .post('/api/admin/session')
      .set('Origin', config.appOrigin)
      .send({ email, password });
    return {
      app,
      database,
      cookie: signedIn.headers['set-cookie']?.[0]?.split(';')[0] ?? '',
      origin: config.appOrigin,
    };
  }

  function addSubscriber(
    database: Database.Database,
    address: string,
    status: 'pending' | 'active' | 'unsubscribed',
  ): string {
    const id = randomUUID();
    database
      .prepare(
        `INSERT INTO subscribers
          (id, email, email_key, status, consent_version, consented_at, referral_code)
         VALUES (?, ?, ?, ?, 'marketing-v1', '2026-12-31T20:00:00.000Z', ?)`,
      )
      .run(id, address, address.toLowerCase(), status, randomUUID());
    return id;
  }

  it('exports active subscribers only and escapes spreadsheet formula cells', async () => {
    const { app, database, cookie, origin } = await createAdminApp();
    addSubscriber(database, '+formula@example.test', 'active');
    addSubscriber(database, 'pending@example.test', 'pending');

    const response = await request(app)
      .post('/api/admin/subscribers/export')
      .set('Origin', origin)
      .set('Cookie', cookie)
      .send({});

    expect(response.status).toBe(200);
    expect(response.headers['content-type']).toContain('text/csv');
    expect(response.text).toContain("'+formula@example.test");
    expect(response.text).not.toContain('pending@example.test');
    expect(database.prepare('SELECT action, entity_id FROM audit_log').get()).toMatchObject({
      action: 'exported',
      entity_id: 'subscribers',
    });
  });

  it('deletes a subscription and stores only its keyed suppression hash in the audit trail', async () => {
    const { app, database, cookie, origin } = await createAdminApp();
    const subscriberId = addSubscriber(database, 'fan@example.test', 'active');

    const response = await request(app)
      .post('/api/admin/people/delete')
      .set('Origin', origin)
      .set('Cookie', cookie)
      .send({ email: ' FAN@example.test ' });

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({ deleted: true, ordersKept: [] });
    expect(
      database.prepare('SELECT id FROM subscribers WHERE id = ?').get(subscriberId),
    ).toBeUndefined();
    expect(database.prepare('SELECT email_hash FROM suppressed_emails').get()).toEqual({
      email_hash: createHmac('sha256', tokenSecret).update('fan@example.test').digest('hex'),
    });
    const audit = database.prepare('SELECT action, entity_id FROM audit_log').get() as {
      action: string;
      entity_id: string;
    };
    expect(audit.action).toBe('personal_data_deleted');
    expect(audit.entity_id).not.toContain('fan@example.test');
  });
});
