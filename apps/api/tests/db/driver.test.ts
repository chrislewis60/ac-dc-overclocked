import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import Database from 'better-sqlite3';
import { afterEach, describe, expect, it } from 'vitest';

describe('better-sqlite3 driver', () => {
  let directory: string | undefined;
  let database: Database.Database | undefined;

  afterEach(async () => {
    database?.close();
    database = undefined;
    if (directory) {
      await rm(directory, { recursive: true, force: true });
      directory = undefined;
    }
  });

  it('opens a temporary file and commits a write transaction', async () => {
    directory = await mkdtemp(join(tmpdir(), 'overclocked-db-'));
    database = new Database(join(directory, 'driver.sqlite'));
    database.exec('CREATE TABLE driver_probe (value INTEGER NOT NULL)');
    database.transaction(() => {
      database?.prepare('INSERT INTO driver_probe (value) VALUES (?)').run(24);
    })();

    const row = database.prepare('SELECT value FROM driver_probe').get() as
      { value: number } | undefined;
    expect(row).toEqual({ value: 24 });
  });
});
