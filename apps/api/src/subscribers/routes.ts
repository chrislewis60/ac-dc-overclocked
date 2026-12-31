import type { Express, NextFunction, Request, Response } from 'express';
import type Database from 'better-sqlite3';
import { subscribeRequestSchema, type SubscribeRequest } from '@overclocked/shared';
import type { Clock } from '../services/clock.js';
import { HttpError } from '../http/errors.js';
import { getValidatedBody, validateBody } from '../http/validate.js';
import type {
  SignedTokenOptions,
  TokenPurpose,
  VerifiedTokenClaims,
} from '../http/signedTokens.js';
import { createSignedTokenService } from '../http/signedTokens.js';
import { askToSubscribe, confirmSubscriber, unsubscribeSubscriber } from './subscribers.js';

function bearerToken(request: Request): string | undefined {
  const authorization = request.get('Authorization');
  const match = authorization?.match(/^Bearer ([A-Za-z0-9._-]+)$/);
  return match?.[1];
}

export function registerSubscriberRoutes(
  app: Express,
  database: Database.Database,
  clock: Clock,
  tokenOptions: SignedTokenOptions,
): void {
  const tokens = createSignedTokenService(tokenOptions);

  app.post('/api/subscribers', validateBody(subscribeRequestSchema), (request, response, next) => {
    try {
      const input = getValidatedBody<SubscribeRequest>(response);
      askToSubscribe(database, clock, tokenOptions.currentSecret, input);
      response.status(202).end();
    } catch (error) {
      next(error);
    }
  });

  app.post('/api/subscribers/confirm', (request, response, next) => {
    completeLinkAction(request, response, next, tokens, 'subscriber-confirm', (claims) =>
      confirmSubscriber(database, clock, tokenOptions.currentSecret, claims),
    );
  });

  app.post('/api/subscribers/unsubscribe', (request, response, next) => {
    completeLinkAction(request, response, next, tokens, 'unsubscribe', (claims) =>
      unsubscribeSubscriber(database, clock, claims),
    );
  });
}

function completeLinkAction(
  request: Request,
  response: Response,
  next: NextFunction,
  tokens: ReturnType<typeof createSignedTokenService>,
  purpose: TokenPurpose,
  action: (claims: VerifiedTokenClaims) => boolean,
): void {
  const token = bearerToken(request);
  if (!token) {
    next(new HttpError(401, 'invalid_link', 'This link is invalid or has expired.'));
    return;
  }
  let claims: VerifiedTokenClaims;
  try {
    claims = tokens.verify(token, purpose);
  } catch {
    next(new HttpError(401, 'invalid_link', 'This link is invalid or has expired.'));
    return;
  }
  if (!action(claims)) {
    next(new HttpError(401, 'invalid_link', 'This link is invalid or has expired.'));
    return;
  }
  response.status(204).end();
}
