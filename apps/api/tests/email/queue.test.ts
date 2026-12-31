import Database from 'better-sqlite3';
import { afterEach, describe, expect, it } from 'vitest';
import { enqueueEmail, processDueEmails } from '../../src/email/queue.js';

describe('email queue', () => {
  let database: Database.Database | undefined;
  let now = new Date('2026-12-31T20:00:00.000Z');
  const clock = { now: () => new Date(now) };

  afterEach(() => {
    database?.close();
    database = undefined;
    now = new Date('2026-12-31T20:00:00.000Z');
  });

  function createQueueDatabase(): Database.Database {
    database = new Database(':memory:');
    database.exec(`
      CREATE TABLE email_queue (
        id TEXT PRIMARY KEY,
        template TEXT NOT NULL,
        entity_id TEXT NOT NULL,
        recipient TEXT NOT NULL,
        status TEXT NOT NULL CHECK (status IN ('queued', 'sent', 'failed')),
        attempts INTEGER NOT NULL DEFAULT 0,
        next_attempt_at TEXT NOT NULL,
        last_error TEXT
      )
    `);
    return database;
  }

  it('is committed or rolled back with the business change that queued it', () => {
    const db = createQueueDatabase();
    const rollback = db.transaction(() => {
      enqueueEmail(db, clock, {
        template: 'subscriber-confirm',
        entityId: 'subscriber-1',
        recipient: 'fan@example.test',
      });
      throw new Error('business change failed');
    });

    expect(rollback).toThrow('business change failed');
    expect(db.prepare('SELECT COUNT(*) AS count FROM email_queue').get()).toEqual({ count: 0 });

    enqueueEmail(db, clock, {
      template: 'subscriber-confirm',
      entityId: 'subscriber-1',
      recipient: 'fan@example.test',
    });
    expect(db.prepare('SELECT COUNT(*) AS count FROM email_queue').get()).toEqual({ count: 1 });
  });

  it('retries with increasing delays and marks the message failed after the last attempt', async () => {
    const db = createQueueDatabase();
    enqueueEmail(db, clock, {
      template: 'subscriber-confirm',
      entityId: 'subscriber-1',
      recipient: 'fan@example.test',
    });
    const sender = {
      send: async () => {
        throw new Error('provider unavailable');
      },
    };

    expect(await processDueEmails(db, sender, clock, 3)).toMatchObject({ retried: 1 });
    expect(db.prepare('SELECT attempts, next_attempt_at FROM email_queue').get()).toEqual({
      attempts: 1,
      next_attempt_at: '2026-12-31T20:01:00.000Z',
    });

    now = new Date(now.getTime() + 60_000);
    expect(await processDueEmails(db, sender, clock, 3)).toMatchObject({ retried: 1 });
    expect(db.prepare('SELECT attempts, next_attempt_at FROM email_queue').get()).toEqual({
      attempts: 2,
      next_attempt_at: '2026-12-31T20:06:00.000Z',
    });

    now = new Date(now.getTime() + 5 * 60_000);
    expect(await processDueEmails(db, sender, clock, 3)).toMatchObject({ failed: 1 });
    expect(db.prepare('SELECT status, attempts, last_error FROM email_queue').get()).toEqual({
      status: 'failed',
      attempts: 3,
      last_error: 'delivery_failed',
    });
  });
});
