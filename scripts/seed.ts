import { fileURLToPath } from 'node:url';
import { openDatabase } from '../apps/api/src/db/database.js';
import { runMigrations } from '../apps/api/src/db/migrate.js';
import { loadConfig } from '../apps/api/src/config.js';
import { seedSampleContent } from '../apps/api/src/content/sampleContent.js';

const config = loadConfig();
const database = openDatabase(config.databasePath);
try {
  const migrationDirectory = fileURLToPath(
    new URL('../apps/api/src/db/migrations', import.meta.url),
  );
  runMigrations(database, migrationDirectory);
  seedSampleContent(database);
  console.info('Sample Overclocked albums and tour dates are ready.');
} finally {
  database.close();
}
