import type { RequestHandler } from 'express';
import { HttpError } from './errors.js';

export function sameOrigin(appOrigin: string): RequestHandler {
  const expectedOrigin = new URL(appOrigin).origin;

  return (request, _response, next) => {
    if (request.method === 'GET' || request.method === 'HEAD' || request.method === 'OPTIONS') {
      next();
      return;
    }
    if (request.path === '/webhooks/stripe') {
      next();
      return;
    }

    const origin = request.get('Origin');
    if (!origin || !isMatchingOrigin(origin, expectedOrigin)) {
      next(new HttpError(403, 'cross_origin_request', 'This request must come from this website.'));
      return;
    }
    next();
  };
}

function isMatchingOrigin(origin: string, expectedOrigin: string): boolean {
  try {
    return new URL(origin).origin === expectedOrigin;
  } catch {
    return false;
  }
}
