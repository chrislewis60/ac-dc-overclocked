import type { RequestHandler, Response } from 'express';
import type { z } from 'zod';
import { HttpError } from './errors.js';

export function validateBody<Schema extends z.ZodType>(schema: Schema): RequestHandler {
  return (request, response, next) => {
    const result = schema.safeParse(request.body);
    if (!result.success) {
      next(new HttpError(400, 'invalid_request', 'The request contains invalid fields.'));
      return;
    }
    response.locals.validatedBody = result.data;
    next();
  };
}

export function getValidatedBody<Body>(response: Response): Body {
  const body: unknown = response.locals.validatedBody;
  if (body === undefined) {
    throw new Error('Validated request body is not available');
  }
  return body as Body;
}
