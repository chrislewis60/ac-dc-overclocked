import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { randomUUID } from 'node:crypto';
import Database from 'better-sqlite3';
import { hashPassword } from '../apps/api/src/admin/passwords.js';
import { runMigrations } from '../apps/api/src/db/migrate.js';
import { seedSampleContent } from '../apps/api/src/content/sampleContent.js';

const dataDirectory = resolve('.data');
const databaseName = `e2e-${randomUUID()}.sqlite`;
const databasePath = resolve(dataDirectory, databaseName);
const databasePointer = resolve(dataDirectory, 'e2e-current');
const adminEmail = 'e2e-admin@example.test';
const adminPassword = 'e2e-only-password-not-used-outside-tests';

mkdirSync(dataDirectory, { recursive: true });
if (existsSync(databasePointer)) {
  throw new Error(
    'A browser-test database is already active. Finish that run before starting another.',
  );
}

const database = new Database(databasePath);
try {
  runMigrations(database, resolve('apps/api/src/db/migrations'));
  if (process.env.AUTOMATION_MODE === 'demo' || process.env.AUTOMATION_MODE === 'visual') {
    seedSampleContent(database);
  }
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
writeFileSync(databasePointer, databaseName, { encoding: 'utf8', flag: 'wx' });
