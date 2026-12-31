import pino, { type Logger } from 'pino';
import type { RuntimeEnvironment } from '../config.js';

export function createLogger(environment: RuntimeEnvironment): Logger {
  return pino({
    level: environment === 'test' ? 'silent' : 'info',
    redact: [
      'req.headers.authorization',
      'req.headers.cookie',
      'req.headers["stripe-signature"]',
      'res.headers.set-cookie',
    ],
  });
}
