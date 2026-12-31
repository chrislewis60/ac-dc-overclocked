import { fileURLToPath } from 'node:url';
import { loadConfig } from '../config.js';
import { openDatabase } from './database.js';
import { runMigrations } from './migrate.js';

const config = loadConfig();
const database = openDatabase(config.databasePath);
try {
  const migrationDirectory = fileURLToPath(new URL('./migrations', import.meta.url));
  runMigrations(database, migrationDirectory);
  console.info('Database migrations are current.');
} finally {
  database.close();
}
