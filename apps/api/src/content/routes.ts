import type { Express } from 'express';
import type Database from 'better-sqlite3';
import type { AppConfig } from '../config.js';
import type { Clock } from '../services/clock.js';
import { HttpError } from '../http/errors.js';
import { getShowContent, getSiteContent } from './content.js';

export function registerContentRoutes(
  app: Express,
  database: Database.Database,
  config: AppConfig,
  clock: Clock,
): void {
  app.get('/api/site', (_request, response, next) => {
    try {
      response.json(getSiteContent(database, config, clock));
    } catch (error) {
      next(error);
    }
  });

  app.get('/api/shows/:slug', (request, response, next) => {
    try {
      const show = getShowContent(database, request.params.slug, clock);
      if (!show) {
        next(new HttpError(404, 'show_not_found', 'This show is not available.'));
        return;
      }
      response.json(show);
    } catch (error) {
      next(error);
    }
  });
}
