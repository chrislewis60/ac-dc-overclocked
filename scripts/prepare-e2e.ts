import { mkdirSync, rmSync } from 'node:fs';
import { resolve } from 'node:path';
import Database from 'better-sqlite3';
import { hashPassword } from '../apps/api/src/admin/passwords.js';
import { runMigrations } from '../apps/api/src/db/migrate.js';

const dataDirectory = resolve('.data');
const databasePath = resolve(dataDirectory, 'e2e.sqlite');
const adminEmail = 'e2e-admin@example.test';
const adminPassword = 'e2e-only-password-not-used-outside-tests';

mkdirSync(dataDirectory, { recursive: true });
for (const path of [databasePath, `${databasePath}-shm`, `${databasePath}-wal`]) {
  rmSync(path, { force: true });
}

const database = new Database(databasePath);
try {
  runMigrations(database, resolve('apps/api/src/db/migrations'));
  const passwordHash = await hashPassword(adminPassword);
  database
    .prepare(
      `INSERT INTO admins (id, email, email_key, password_hash)
       VALUES ('e2e-admin', ?, ?, ?)`,
    )
    .run(adminEmail, adminEmail, passwordHash);
} finally {
  database.close();
}
