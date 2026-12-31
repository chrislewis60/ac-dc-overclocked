import { resolve } from 'node:path';
import Database from 'better-sqlite3';
import { afterEach, describe, expect, it } from 'vitest';
import { runMigrations } from '../../src/db/migrate.js';
import { seedSampleContent } from '../../src/content/sampleContent.js';

describe('sample content seed', () => {
  let database: Database.Database | undefined;

  afterEach(() => {
    database?.close();
    database = undefined;
  });

  it('creates labelled sample tour and album content idempotently', () => {
    database = new Database(':memory:');
    runMigrations(database, resolve('apps/api/src/db/migrations'));

    seedSampleContent(database);
    seedSampleContent(database);

    expect(database.prepare('SELECT COUNT(*) AS count FROM shows').get()).toEqual({ count: 6 });
    expect(database.prepare('SELECT COUNT(*) AS count FROM albums').get()).toEqual({ count: 4 });
    expect(
      database
        .prepare("SELECT COUNT(*) AS count FROM albums WHERE story LIKE 'Sample content:%'")
        .get(),
    ).toEqual({ count: 4 });
  });
});
