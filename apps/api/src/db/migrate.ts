import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import type Database from 'better-sqlite3';

export function runMigrations(database: Database.Database, migrationDirectory: string): void {
  database.exec(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      name TEXT PRIMARY KEY,
      applied_at TEXT NOT NULL
    )
  `);

  const migrationNames = readdirSync(migrationDirectory)
    .filter((name) => name.endsWith('.sql'))
    .sort();

  for (const name of migrationNames) {
    if (!/^\d{3}_[a-z0-9_-]+\.sql$/.test(name)) {
      throw new Error(`Invalid migration filename: ${name}`);
    }

    const alreadyApplied = database
      .prepare('SELECT 1 FROM schema_migrations WHERE name = ?')
      .get(name);
    if (alreadyApplied) {
      continue;
    }

    const sql = readFileSync(join(migrationDirectory, name), 'utf8');
    database.transaction(() => {
      database.exec(sql);
      database
        .prepare('INSERT INTO schema_migrations (name, applied_at) VALUES (?, ?)')
        .run(name, new Date().toISOString());
    })();
  }
}
