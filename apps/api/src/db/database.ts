import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import Database from 'better-sqlite3';

export function openDatabase(filename: string): Database.Database {
  if (filename !== ':memory:') {
    const fullPath = resolve(filename);
    mkdirSync(dirname(fullPath), { recursive: true, mode: 0o700 });
    const database = new Database(fullPath);
    configureDatabase(database, true);
    return database;
  }

  const database = new Database(':memory:');
  configureDatabase(database, false);
  return database;
}

function configureDatabase(database: Database.Database, useWriteAheadLog: boolean): void {
  database.pragma('foreign_keys = ON');
  database.pragma('busy_timeout = 5000');
  database.pragma('synchronous = NORMAL');
  if (useWriteAheadLog) {
    database.pragma('journal_mode = WAL');
  }
}
