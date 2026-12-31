import type Database from 'better-sqlite3';
import type { Logger } from 'pino';
import { processDueEmails, type EmailSender } from './email/queue.js';
import type { Clock } from './services/clock.js';

export interface BackgroundJobs {
  stop(): Promise<void>;
}

export function startJobs(
  database: Database.Database,
  sender: EmailSender,
  clock: Clock,
  logger: Logger,
  intervalMilliseconds = 5_000,
): BackgroundJobs {
  let running = false;
  let stopped = false;

  const run = async (): Promise<void> => {
    if (running || stopped) {
      return;
    }
    running = true;
    try {
      const result = await processDueEmails(database, sender, clock);
      if (result.failed > 0) {
        logger.warn({ count: result.failed }, 'Email delivery failed after retries');
      }
    } catch {
      logger.error('Email queue processing failed');
    } finally {
      running = false;
    }
  };

  void run();
  const timer = setInterval(() => void run(), intervalMilliseconds);

  return {
    async stop(): Promise<void> {
      stopped = true;
      clearInterval(timer);
      while (running) {
        await new Promise((resolve) => setTimeout(resolve, 10));
      }
    },
  };
}
