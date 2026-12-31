import { randomUUID } from 'node:crypto';
import { resolve } from 'node:path';
import Database from 'better-sqlite3';
import request from 'supertest';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { loadConfig } from '../../src/config.js';
import { runMigrations } from '../../src/db/migrate.js';
import { hashPassword } from '../../src/admin/passwords.js';
import { createApp } from '../../src/http/app.js';

describe('admin summary', () => {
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

  it('returns grouped operational totals without subscriber addresses', async () => {
    const database = new Database(':memory:');
    databases.push(database);
    runMigrations(database, resolve('apps/api/src/db/migrations'));
    database
      .prepare(
        `INSERT INTO admins (id, email, email_key, password_hash)
         VALUES (?, ?, ?, ?)`,
      )
      .run(randomUUID(), email, email, passwordHash);
    database
      .prepare(
        `INSERT INTO subscribers
          (id, email, email_key, status, consent_version, consented_at, source, referral_code)
         VALUES (?, ?, ?, 'active', 'marketing-v1', ?, ?, ?)`,
      )
      .run(
        randomUUID(),
        'fan@example.test',
        'fan@example.test',
        '2026-12-31T20:00:00.000Z',
        'tour-poster',
        randomUUID(),
      );
    database
      .prepare(
        `INSERT INTO subscribers
          (id, email, email_key, status, consent_version, consented_at, source, referral_code)
         VALUES (?, ?, ?, 'pending', 'marketing-v1', ?, ?, ?)`,
      )
      .run(
        randomUUID(),
        'pending@example.test',
        'pending@example.test',
        '2026-12-31T20:00:00.000Z',
        'tour-poster',
        randomUUID(),
      );
    database
      .prepare(
        `INSERT INTO email_queue
          (id, template, entity_id, recipient, status, attempts, next_attempt_at)
         VALUES (?, 'subscriber-confirm', ?, ?, 'failed', 3, ?)`,
      )
      .run(randomUUID(), randomUUID(), 'fan@example.test', '2026-12-31T20:00:00.000Z');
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

    const response = await request(app)
      .get('/api/admin/summary')
      .set('Cookie', signedIn.headers['set-cookie']?.[0]?.split(';')[0] ?? '');

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({
      sales: { orders: 0, tickets: 0, revenueByCurrency: [] },
      subscribersBySource: [{ source: 'tour-poster', count: 1 }],
      chatUsage: { requests: 0, inputTokens: 0, outputTokens: 0 },
      failedEmails: 1,
      ordersNeedingAttention: 0,
    });
    expect(JSON.stringify(response.body)).not.toContain('fan@example.test');
  });
});
