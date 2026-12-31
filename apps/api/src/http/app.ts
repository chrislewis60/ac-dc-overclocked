import { randomUUID } from 'node:crypto';
import express, { type Express, type Request } from 'express';
import helmet from 'helmet';
import type { Logger } from 'pino';
import { pinoHttp } from 'pino-http';
import type Database from 'better-sqlite3';
import type { AppConfig } from '../config.js';
import { SystemClock, type Clock } from '../services/clock.js';
import { registerContentRoutes } from '../content/routes.js';
import { registerSubscriberRoutes } from '../subscribers/routes.js';
import { registerAdminRoutes } from '../admin/routes.js';
import { errorHandler, notFoundHandler } from './errors.js';
import { createLogger } from './logger.js';
import { createApiRateLimiter } from './rateLimits.js';
import { sameOrigin } from './sameOrigin.js';

export interface AppDependencies {
  config: AppConfig;
  database: Database.Database;
  logger?: Logger;
  clock?: Clock;
}

export function createApp({
  config,
  database,
  logger,
  clock = new SystemClock(),
}: AppDependencies): Express {
  const app = express();
  const requestLogger = logger ?? createLogger(config.nodeEnv);

  app.disable('x-powered-by');
  app.use((request, response, next) => {
    const id = randomUUID();
    response.locals.requestId = id;
    response.setHeader('X-Request-ID', id);
    next();
  });
  app.use(
    pinoHttp({
      logger: requestLogger,
      serializers: {
        req: (request: Request) => ({
          method: request.method,
          path: request.url.split('?')[0],
        }),
      },
    }),
  );
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          'default-src': ["'self'"],
          'base-uri': ["'self'"],
          'connect-src': ["'self'"],
          'font-src': ["'self'"],
          'form-action': ["'self'"],
          'frame-ancestors': ["'none'"],
          'img-src': ["'self'", 'data:'],
          'object-src': ["'none'"],
          'script-src': ["'self'"],
          'style-src': ["'self'"],
          ...(config.nodeEnv === 'production' ? { 'upgrade-insecure-requests': [] } : {}),
        },
      },
      frameguard: { action: 'deny' },
      hsts:
        config.nodeEnv === 'production' ? { maxAge: 31_536_000, includeSubDomains: true } : false,
    }),
  );
  app.use('/api', createApiRateLimiter(config.rateLimitMax));
  app.use('/api', sameOrigin(config.appOrigin));
  app.use(express.json({ limit: '32kb', strict: true }));

  app.get('/api/health', (_request, response, next) => {
    try {
      database.prepare('SELECT 1').get();
      response.json({ status: 'ok' });
    } catch (error) {
      next(error);
    }
  });

  registerContentRoutes(app, database, config, clock);
  registerSubscriberRoutes(app, database, clock, { currentSecret: config.tokenSecret });
  registerAdminRoutes(app, database, config, clock);
  app.use('/api', notFoundHandler);
  app.use(errorHandler);
  return app;
}
