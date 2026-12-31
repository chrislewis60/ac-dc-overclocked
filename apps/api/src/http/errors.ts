import type { ErrorRequestHandler, Request, Response } from 'express';

export class HttpError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = 'HttpError';
  }
}

function requestId(response: Response): string {
  const value: unknown = response.locals.requestId;
  return typeof value === 'string' ? value : 'unavailable';
}

function sendProblem(response: Response, status: number, code: string, detail: string): void {
  response
    .status(status)
    .type('application/problem+json')
    .json({
      type: 'about:blank',
      title: status >= 500 ? 'Server error' : 'Request rejected',
      status,
      detail,
      code,
      requestId: requestId(response),
    });
}

export const notFoundHandler = (_request: Request, response: Response): void => {
  sendProblem(response, 404, 'not_found', 'The requested resource was not found.');
};

export const errorHandler: ErrorRequestHandler = (error: unknown, _request, response, _next) => {
  void _next;
  if (error instanceof HttpError) {
    sendProblem(response, error.status, error.code, error.message);
    return;
  }

  if (isRequestBodyError(error)) {
    sendProblem(response, 400, 'invalid_json', 'The request body must contain valid JSON.');
    return;
  }

  sendProblem(response, 500, 'internal_error', 'An unexpected error occurred.');
};

function isRequestBodyError(error: unknown): boolean {
  if (typeof error !== 'object' || error === null) {
    return false;
  }
  return (
    'type' in error &&
    error.type === 'entity.parse.failed' &&
    'status' in error &&
    error.status === 400
  );
}
