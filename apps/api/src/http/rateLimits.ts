import { rateLimit } from 'express-rate-limit';
import type { RequestHandler } from 'express';

export function createApiRateLimiter(limit: number): RequestHandler {
  return rateLimit({
    windowMs: 10 * 60 * 1000,
    limit,
    standardHeaders: true,
    legacyHeaders: false,
    skip: (request) => request.path === '/health' || request.path === '/webhooks/stripe',
    handler: (_request, response) => {
      response.setHeader('Retry-After', '600');
      response.status(429).type('application/problem+json').json({
        type: 'about:blank',
        title: 'Request rejected',
        status: 429,
        detail: 'Too many requests. Please try again later.',
        code: 'rate_limited',
        requestId: response.locals.requestId,
      });
    },
  });
}
