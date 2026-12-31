import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import Database from 'better-sqlite3';
import { afterEach, describe, expect, it } from 'vitest';
import { runMigrations } from '../../src/db/migrate.js';

describe('runMigrations', () => {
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

  async function createFixture(): Promise<{ migrationDirectory: string }> {
    directory = await mkdtemp(join(tmpdir(), 'overclocked-migrations-'));
    const migrationDirectory = join(directory, 'migrations');
    await mkdir(migrationDirectory);
    database = new Database(join(directory, 'test.sqlite'));
    return { migrationDirectory };
  }

  it('runs migrations once in filename order', async () => {
    const { migrationDirectory } = await createFixture();
    await writeFile(
      join(migrationDirectory, '002_second.sql'),
      "INSERT INTO migration_order (step) VALUES ('second');",
    );
    await writeFile(
      join(migrationDirectory, '001_first.sql'),
      "CREATE TABLE migration_order (step TEXT NOT NULL); INSERT INTO migration_order (step) VALUES ('first');",
    );

    await runMigrations(database!, migrationDirectory);
    await runMigrations(database!, migrationDirectory);

    expect(database!.prepare('SELECT step FROM migration_order ORDER BY rowid').all()).toEqual([
      { step: 'first' },
      { step: 'second' },
    ]);
  });

  it('rolls back a failed migration without recording it as applied', async () => {
    const { migrationDirectory } = await createFixture();
    await writeFile(
      join(migrationDirectory, '001_first.sql'),
      'CREATE TABLE existing_table (value TEXT NOT NULL);',
    );
    await writeFile(
      join(migrationDirectory, '002_broken.sql'),
      'CREATE TABLE failed_table (value TEXT); THIS IS NOT VALID SQL;',
    );

    expect(() => runMigrations(database!, migrationDirectory)).toThrow();

    expect(database!.prepare('SELECT name FROM schema_migrations ORDER BY name').all()).toEqual([
      { name: '001_first.sql' },
    ]);
    expect(
      database!
        .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'failed_table'")
        .get(),
    ).toBeUndefined();
  });
});
