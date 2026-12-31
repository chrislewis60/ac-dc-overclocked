import { randomUUID } from 'node:crypto';
import type Database from 'better-sqlite3';
import type { Clock } from '../services/clock.js';

export interface EmailJob {
  id: string;
  template: string;
  entityId: string;
  recipient: string;
}

export interface EmailSender {
  send(email: EmailJob): Promise<void>;
}

interface EmailQueueRow {
  id: string;
  template: string;
  entity_id: string;
  recipient: string;
  attempts: number;
}

export interface EmailProcessingResult {
  sent: number;
  retried: number;
  failed: number;
}

function retryDelayMilliseconds(attempts: number): number {
  if (attempts === 1) {
    return 60_000;
  }
  if (attempts === 2) {
    return 300_000;
  }
  return 900_000;
}

export function enqueueEmail(
  database: Database.Database,
  clock: Clock,
  message: Omit<EmailJob, 'id'>,
): string {
  const id = randomUUID();
  database
    .prepare(
      `INSERT INTO email_queue
        (id, template, entity_id, recipient, status, attempts, next_attempt_at)
       VALUES (?, ?, ?, ?, 'queued', 0, ?)`,
    )
    .run(id, message.template, message.entityId, message.recipient, clock.now().toISOString());
  return id;
}

export async function processDueEmails(
  database: Database.Database,
  sender: EmailSender,
  clock: Clock,
  maxAttempts = 3,
): Promise<EmailProcessingResult> {
  if (!Number.isInteger(maxAttempts) || maxAttempts < 1) {
    throw new Error('maxAttempts must be a positive integer');
  }

  const now = clock.now();
  const dueEmails = database
    .prepare<[string], EmailQueueRow>(
      `SELECT id, template, entity_id, recipient, attempts
       FROM email_queue
       WHERE status = 'queued' AND next_attempt_at <= ?
       ORDER BY next_attempt_at, id`,
    )
    .all(now.toISOString());
  const result: EmailProcessingResult = { sent: 0, retried: 0, failed: 0 };

  for (const email of dueEmails) {
    const attempts = email.attempts + 1;
    const claimed = database
      .prepare(
        `UPDATE email_queue
         SET attempts = ?
         WHERE id = ? AND status = 'queued' AND attempts = ?`,
      )
      .run(attempts, email.id, email.attempts);
    if (claimed.changes !== 1) {
      continue;
    }

    try {
      await sender.send({
        id: email.id,
        template: email.template,
        entityId: email.entity_id,
        recipient: email.recipient,
      });
      database
        .prepare("UPDATE email_queue SET status = 'sent', last_error = NULL WHERE id = ?")
        .run(email.id);
      result.sent += 1;
    } catch {
      const permanentlyFailed = attempts >= maxAttempts;
      const delay = retryDelayMilliseconds(attempts);
      const nextAttemptAt = new Date(now.getTime() + delay).toISOString();
      database
        .prepare(
          `UPDATE email_queue
           SET status = ?, next_attempt_at = ?, last_error = ?
           WHERE id = ?`,
        )
        .run(permanentlyFailed ? 'failed' : 'queued', nextAttemptAt, 'delivery_failed', email.id);
      if (permanentlyFailed) {
        result.failed += 1;
      } else {
        result.retried += 1;
      }
    }
  }

  return result;
}
