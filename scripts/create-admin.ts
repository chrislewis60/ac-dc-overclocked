import { randomUUID } from 'node:crypto';
import { emailAddressSchema, emailKey } from '@overclocked/shared';
import { fileURLToPath } from 'node:url';
import { loadConfig } from '../apps/api/src/config.js';
import { openDatabase } from '../apps/api/src/db/database.js';
import { runMigrations } from '../apps/api/src/db/migrate.js';
import { hashPassword } from '../apps/api/src/admin/passwords.js';

function readHiddenPassword(prompt: string): Promise<string> {
  if (!process.stdin.isTTY || !process.stdin.setRawMode) {
    throw new Error('Run this command in an interactive terminal to enter a hidden password.');
  }

  return new Promise((resolvePassword, reject) => {
    let password = '';
    process.stdout.write(prompt);
    process.stdin.setRawMode(true);
    process.stdin.resume();

    const finish = (error?: Error) => {
      process.stdin.setRawMode(false);
      process.stdin.pause();
      process.stdin.removeListener('data', onData);
      process.stdout.write('\n');
      if (error) {
        reject(error);
      } else {
        resolvePassword(password);
      }
    };

    const onData = (chunk: Buffer) => {
      for (const character of chunk.toString('utf8')) {
        if (character === '\u0003') {
          finish(new Error('Password entry cancelled.'));
          return;
        }
        if (character === '\r' || character === '\n') {
          finish();
          return;
        }
        if (character === '\u007f' || character === '\b') {
          password = password.slice(0, -1);
        } else {
          password += character;
        }
      }
    };

    process.stdin.on('data', onData);
  });
}

function readEmailArgument(argumentsList: string[]): string {
  const index = argumentsList.indexOf('--email');
  const value = index >= 0 ? argumentsList[index + 1] : undefined;
  const parsed = emailAddressSchema.safeParse(value);
  if (!parsed.success) {
    throw new Error('Usage: npm run admin:create -- --email admin@example.com');
  }
  return parsed.data;
}

const email = readEmailArgument(process.argv.slice(2));
const config = loadConfig();
const password = await readHiddenPassword('Admin password (12-200 characters): ');
const passwordHash = await hashPassword(password);
const database = openDatabase(config.databasePath);

try {
  const migrationDirectory = fileURLToPath(
    new URL('../apps/api/src/db/migrations', import.meta.url),
  );
  runMigrations(database, migrationDirectory);
  database
    .prepare(
      `INSERT INTO admins (id, email, email_key, password_hash)
       VALUES (?, ?, ?, ?)`,
    )
    .run(randomUUID(), email, emailKey(email), passwordHash);
  process.stdout.write(`Created admin account for ${email}.\n`);
} finally {
  database.close();
}
