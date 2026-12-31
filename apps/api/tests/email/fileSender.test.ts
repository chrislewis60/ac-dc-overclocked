import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import Database from 'better-sqlite3';
import { afterEach, describe, expect, it } from 'vitest';
import { FileEmailSender } from '../../src/services/email.js';
import { createSignedTokenService } from '../../src/http/signedTokens.js';

describe('file email sender', () => {
  let database: Database.Database | undefined;
  let directory: string | undefined;

  afterEach(async () => {
    database?.close();
    database = undefined;
    if (directory) {
      await rm(directory, { recursive: true, force: true });
      directory = undefined;
    }
  });

  it('renders a short-lived confirmation link at send time without storing it in the queue', async () => {
    database = new Database(':memory:');
    database.exec(`
      CREATE TABLE subscribers (
        id TEXT PRIMARY KEY, email TEXT NOT NULL, status TEXT NOT NULL
      );
      CREATE TABLE email_queue (
        id TEXT PRIMARY KEY, template TEXT NOT NULL, entity_id TEXT NOT NULL
      );
    `);
    database
      .prepare('INSERT INTO subscribers (id, email, status) VALUES (?, ?, ?)')
      .run('subscriber-1', 'fan@example.test', 'pending');
    database
      .prepare('INSERT INTO email_queue (id, template, entity_id) VALUES (?, ?, ?)')
      .run('job-1', 'subscriber-confirm', 'subscriber-1');
    directory = await mkdtemp(join(tmpdir(), 'overclocked-email-'));
    const secret = 't'.repeat(40);
    const sender = new FileEmailSender(
      database,
      { currentSecret: secret },
      'http://localhost:5173',
      directory,
    );

    await sender.send({
      id: 'job-1',
      template: 'subscriber-confirm',
      entityId: 'subscriber-1',
      recipient: 'fan@example.test',
    });

    const email = JSON.parse(await readFile(join(directory, 'job-1.json'), 'utf8')) as {
      to: string;
      text: string;
    };
    const token = new URL(
      email.text.match(/http:\/\/localhost:5173\/confirm#[^\s]+/)![0],
    ).hash.slice(1);
    expect(email.to).toBe('fan@example.test');
    expect(token).toBeTruthy();
    expect(
      createSignedTokenService({ currentSecret: secret }).verify(token!, 'subscriber-confirm'),
    ).toMatchObject({ subscriberId: 'subscriber-1' });
    expect(database.prepare('SELECT * FROM email_queue').get()).not.toHaveProperty('token');
  });

  it('does not send a confirmation for a no-longer-pending subscriber', async () => {
    database = new Database(':memory:');
    database.exec(
      'CREATE TABLE subscribers (id TEXT PRIMARY KEY, email TEXT NOT NULL, status TEXT NOT NULL)',
    );
    database
      .prepare('INSERT INTO subscribers (id, email, status) VALUES (?, ?, ?)')
      .run('subscriber-1', 'fan@example.test', 'unsubscribed');
    directory = await mkdtemp(join(tmpdir(), 'overclocked-email-'));
    const sender = new FileEmailSender(
      database,
      { currentSecret: 't'.repeat(40) },
      'http://localhost:5173',
      directory,
    );

    await expect(
      sender.send({
        id: 'job-1',
        template: 'subscriber-confirm',
        entityId: 'subscriber-1',
        recipient: 'fan@example.test',
      }),
    ).rejects.toThrow('Email job does not match a pending subscriber');
  });
});
