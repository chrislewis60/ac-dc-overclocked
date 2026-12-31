import { fileURLToPath } from 'node:url';
import { existsSync } from 'node:fs';
import { isAbsolute, resolve } from 'node:path';
import express from 'express';
import { createApp } from './http/app.js';
import { createLogger } from './http/logger.js';
import { openDatabase } from './db/database.js';
import { runMigrations } from './db/migrate.js';
import { FileEmailSender } from './services/email.js';
import { SystemClock } from './services/clock.js';
import { loadConfig } from './config.js';
import { startJobs } from './jobs.js';

const config = loadConfig();
const workspaceRoot = resolve(fileURLToPath(new URL('../../../', import.meta.url)));
const databasePath =
  config.databasePath === ':memory:'
    ? config.databasePath
    : isAbsolute(config.databasePath)
      ? config.databasePath
      : resolve(workspaceRoot, config.databasePath);
const database = openDatabase(databasePath);
const migrationDirectory = fileURLToPath(new URL('./db/migrations', import.meta.url));
runMigrations(database, migrationDirectory);

const logger = createLogger(config.nodeEnv);
const app = createApp({ config, database, logger });
const webBuildDirectory = resolve(workspaceRoot, 'apps/web/dist');
if (existsSync(resolve(webBuildDirectory, 'index.html'))) {
  app.use(express.static(webBuildDirectory, { index: false, maxAge: '1d' }));
  app.get(/^\/(?!api(?:\/|$)).*/, (_request, response) => {
    response.sendFile(resolve(webBuildDirectory, 'index.html'));
  });
}
const jobs = startJobs(
  database,
  new FileEmailSender(
    database,
    { currentSecret: config.tokenSecret },
    config.appOrigin,
    resolve(workspaceRoot, '.data/outbox'),
  ),
  new SystemClock(),
  logger,
);
const server = app.listen(config.port, config.host, () => {
  logger.info({ port: config.port }, 'Overclocked API listening');
});

let shuttingDown = false;
const shutdown = (): void => {
  if (shuttingDown) {
    return;
  }
  shuttingDown = true;
  void jobs.stop().then(() => {
    server.close((error) => {
      if (error) {
        logger.error('HTTP server failed to close cleanly');
        process.exitCode = 1;
      } else {
        database.close();
      }
    });
  });
};

process.once('SIGINT', shutdown);
process.once('SIGTERM', shutdown);
