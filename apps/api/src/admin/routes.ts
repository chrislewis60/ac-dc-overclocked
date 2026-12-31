import { z } from 'zod';
import { rateLimit } from 'express-rate-limit';
import type { Express } from 'express';
import type Database from 'better-sqlite3';
import type { AppConfig } from '../config.js';
import type { Clock } from '../services/clock.js';
import { HttpError } from '../http/errors.js';
import { getValidatedBody, validateBody } from '../http/validate.js';
import { deletePersonData, exportActiveSubscribers } from './people.js';
import { getAdminSummary } from './summary.js';
import {
  createCollection,
  deleteCollection,
  listCollection,
  updateCollection,
} from './collections.js';
import {
  adminTokenFromRequest,
  AdminSessions,
  getAdminIdentity,
  requireAdminSession,
  serializeAdminCookie,
} from './sessions.js';

const signInSchema = z
  .object({
    email: z.string().trim().max(254).email(),
    password: z.string().min(1).max(200),
  })
  .strict();
const deletePersonSchema = z
  .object({
    email: z.string().trim().max(254).email(),
  })
  .strict();

export function registerAdminRoutes(
  app: Express,
  database: Database.Database,
  config: AppConfig,
  clock: Clock,
): void {
  const sessions = new AdminSessions(database, config, clock);
  const authenticated = requireAdminSession(sessions, config);
  const signInRateLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (_request, response) => {
      response.status(429).type('application/problem+json').json({
        type: 'about:blank',
        title: 'Request rejected',
        status: 429,
        detail: 'Too many sign-in attempts. Please try again later.',
        code: 'sign_in_rate_limited',
        requestId: response.locals.requestId,
      });
    },
  });

  app.get('/api/admin/session', authenticated, (_request, response) => {
    response.json({ email: getAdminIdentity(response).email });
  });

  app.post(
    '/api/admin/session',
    signInRateLimiter,
    validateBody(signInSchema),
    async (_request, response) => {
      const input = getValidatedBody<z.infer<typeof signInSchema>>(response);
      const identity = await sessions.authenticate(input.email, input.password);
      if (!identity) {
        throw new HttpError(401, 'sign_in_failed', 'The email address or password is incorrect.');
      }
      const token = sessions.create(identity.id);
      response.setHeader('Set-Cookie', serializeAdminCookie(config, token));
      response.status(204).end();
    },
  );

  app.delete('/api/admin/session', authenticated, (request, response) => {
    const token = adminTokenFromRequest(request, config);
    if (!token) {
      throw new HttpError(401, 'admin_session_required', 'Sign in to continue.');
    }
    sessions.remove(token);
    response.setHeader('Set-Cookie', serializeAdminCookie(config, '', 0));
    response.status(204).end();
  });

  app.use('/api/admin', authenticated);

  app.post('/api/admin/subscribers/export', (_request, response) => {
    const csv = exportActiveSubscribers(database, clock, getAdminIdentity(response).id);
    response
      .status(200)
      .type('text/csv')
      .setHeader('Content-Disposition', 'attachment; filename="subscribers.csv"');
    response.send(csv);
  });

  app.post('/api/admin/people/delete', validateBody(deletePersonSchema), (request, response) => {
    const input = getValidatedBody<z.infer<typeof deletePersonSchema>>(response);
    response.json(
      deletePersonData(
        database,
        clock,
        config.tokenSecret,
        getAdminIdentity(response).id,
        input.email,
      ),
    );
  });

  app.get('/api/admin/summary', (_request, response) => {
    response.json(getAdminSummary(database));
  });

  app.get('/api/admin/:collection', (request, response) => {
    response.json(listCollection(database, request.params.collection));
  });

  app.post('/api/admin/:collection', (request, response) => {
    const created = createCollection(
      database,
      clock,
      getAdminIdentity(response).id,
      request.params.collection,
      request.body,
    );
    response.status(201).json(created);
  });

  app.put('/api/admin/:collection/:id', (request, response) => {
    const updated = updateCollection(
      database,
      clock,
      getAdminIdentity(response).id,
      request.params.collection,
      request.params.id,
      request.body,
    );
    response.json(updated);
  });

  app.delete('/api/admin/:collection/:id', (request, response) => {
    deleteCollection(
      database,
      clock,
      getAdminIdentity(response).id,
      request.params.collection,
      request.params.id,
    );
    response.status(204).end();
  });
}
