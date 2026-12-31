import { createHmac, randomUUID, randomBytes } from 'node:crypto';
import type Database from 'better-sqlite3';
import { emailKey, type SubscribeRequest } from '@overclocked/shared';
import { enqueueEmail } from '../email/queue.js';
import type { Clock } from '../services/clock.js';
import type { VerifiedTokenClaims } from '../http/signedTokens.js';

interface SubscriberRow {
  id: string;
  email: string;
  email_key: string;
  status: 'pending' | 'active' | 'unsubscribed';
  referral_code: string;
}

function hashEmail(email: string, secret: string): string {
  return createHmac('sha256', secret).update(email).digest('hex');
}

function newReferralCode(): string {
  return randomBytes(12).toString('hex').toUpperCase();
}

export function askToSubscribe(
  database: Database.Database,
  clock: Clock,
  tokenSecret: string,
  input: SubscribeRequest,
): void {
  const normalizedEmail = input.email.trim();
  const normalizedKey = emailKey(normalizedEmail);
  const now = clock.now().toISOString();

  database
    .transaction(() => {
      const existing = database
        .prepare<[string], SubscriberRow>(
          `SELECT id, email, email_key, status, referral_code
           FROM subscribers WHERE email_key = ?`,
        )
        .get(normalizedKey);
      if (existing?.status === 'active' || existing?.status === 'pending') {
        return;
      }

      if (existing?.status === 'unsubscribed') {
        database
          .prepare(
            `UPDATE subscribers
             SET email = ?, status = 'pending', consent_version = ?, consented_at = ?,
                 confirmed_at = NULL, unsubscribed_at = NULL, source = ?
             WHERE id = ?`,
          )
          .run(normalizedEmail, 'marketing-v1', now, input.source ?? null, existing.id);
        enqueueEmail(database, clock, {
          template: 'subscriber-confirm',
          entityId: existing.id,
          recipient: normalizedEmail,
        });
        return;
      }

      const referredBy = input.referralCode
        ? (database
            .prepare<[string], { id: string }>(
              `SELECT id FROM subscribers
               WHERE referral_code = ? AND status = 'active'`,
            )
            .get(input.referralCode)?.id ?? null)
        : null;
      const id = randomUUID();
      database
        .prepare(
          `INSERT INTO subscribers
            (id, email, email_key, status, consent_version, consented_at,
             source, referral_code, referred_by)
           VALUES (?, ?, ?, 'pending', ?, ?, ?, ?, ?)`,
        )
        .run(
          id,
          normalizedEmail,
          normalizedKey,
          'marketing-v1',
          now,
          input.source ?? null,
          newReferralCode(),
          referredBy === id ? null : referredBy,
        );
      enqueueEmail(database, clock, {
        template: 'subscriber-confirm',
        entityId: id,
        recipient: normalizedEmail,
      });
    })
    .immediate();
}

export function confirmSubscriber(
  database: Database.Database,
  clock: Clock,
  tokenSecret: string,
  claims: VerifiedTokenClaims,
): boolean {
  const subscriberId = claims.subscriberId;
  if (typeof subscriberId !== 'string') {
    return false;
  }

  return database
    .transaction(() => {
      const subscriber = database
        .prepare<[string], Pick<SubscriberRow, 'id' | 'email_key' | 'status'>>(
          'SELECT id, email_key, status FROM subscribers WHERE id = ?',
        )
        .get(subscriberId);
      if (!subscriber) {
        return false;
      }
      if (subscriber.status === 'pending') {
        database
          .prepare(
            `UPDATE subscribers
             SET status = 'active', confirmed_at = ?
             WHERE id = ? AND status = 'pending'`,
          )
          .run(clock.now().toISOString(), subscriber.id);
        database
          .prepare('DELETE FROM suppressed_emails WHERE email_hash = ?')
          .run(hashEmail(subscriber.email_key, tokenSecret));
      }
      return true;
    })
    .immediate();
}

export function unsubscribeSubscriber(
  database: Database.Database,
  clock: Clock,
  claims: VerifiedTokenClaims,
): boolean {
  const subscriberId = claims.subscriberId;
  if (typeof subscriberId !== 'string') {
    return false;
  }
  return database
    .transaction(() => {
      const result = database
        .prepare(
          `UPDATE subscribers
           SET status = 'unsubscribed', unsubscribed_at = ?
           WHERE id = ? AND status != 'unsubscribed'`,
        )
        .run(clock.now().toISOString(), subscriberId);
      const exists = database.prepare('SELECT 1 FROM subscribers WHERE id = ?').get(subscriberId);
      return result.changes > 0 || Boolean(exists);
    })
    .immediate();
}
