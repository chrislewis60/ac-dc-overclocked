import { createHmac, randomUUID } from 'node:crypto';
import type Database from 'better-sqlite3';
import { emailKey } from '@overclocked/shared';
import type { Clock } from '../services/clock.js';
import { recordAudit } from './audit.js';

interface SubscriberRow {
  id: string;
  email_key: string;
}

interface KeptOrderRow {
  id: string;
  status: string;
  show_slug: string;
}

function escapeCsv(value: string): string {
  const safeValue = /^[=+\-@]/.test(value.trimStart()) ? `'${value}` : value;
  return `"${safeValue.replaceAll('"', '""')}"`;
}

function tableExists(database: Database.Database, table: string): boolean {
  return Boolean(
    database
      .prepare<[string], { name: string }>(
        "SELECT name FROM sqlite_master WHERE type = 'table' AND name = ?",
      )
      .get(table),
  );
}

export function exportActiveSubscribers(
  database: Database.Database,
  clock: Clock,
  adminId: string,
): string {
  const rows = database
    .prepare<
      [],
      { email: string; consented_at: string; confirmed_at: string | null; source: string | null }
    >(
      `SELECT email, consented_at, confirmed_at, source
       FROM subscribers
       WHERE status = 'active'
       ORDER BY email_key`,
    )
    .all();
  const lines = [
    ['email', 'consented_at', 'confirmed_at', 'source'].map(escapeCsv).join(','),
    ...rows.map((row) =>
      [row.email, row.consented_at, row.confirmed_at ?? '', row.source ?? '']
        .map(escapeCsv)
        .join(','),
    ),
  ];
  recordAudit(database, clock, adminId, 'exported', 'subscribers', 'subscribers');
  return `${lines.join('\r\n')}\r\n`;
}

export function deletePersonData(
  database: Database.Database,
  clock: Clock,
  tokenSecret: string,
  adminId: string,
  address: string,
): { deleted: boolean; ordersKept: Array<{ id: string; status: string; showSlug: string }> } {
  const key = emailKey(address);
  const emailHash = createHmac('sha256', tokenSecret).update(key).digest('hex');

  return database
    .transaction(() => {
      const subscriber = database
        .prepare<[string], SubscriberRow>(
          'SELECT id, email_key FROM subscribers WHERE email_key = ?',
        )
        .get(key);
      const ordersKept = tableExists(database, 'orders')
        ? database
            .prepare<[string], KeptOrderRow>(
              `SELECT orders.id, orders.status, shows.slug AS show_slug
               FROM orders
               JOIN shows ON shows.id = orders.show_id
               WHERE lower(trim(orders.buyer_email)) = ?
               ORDER BY orders.created_at, orders.id`,
            )
            .all(key)
            .map((order) => ({ id: order.id, status: order.status, showSlug: order.show_slug }))
        : [];

      database
        .prepare(
          `INSERT INTO suppressed_emails (email_hash, created_at)
           VALUES (?, ?)
           ON CONFLICT(email_hash) DO UPDATE SET created_at = excluded.created_at`,
        )
        .run(emailHash, clock.now().toISOString());

      if (subscriber) {
        if (tableExists(database, 'city_votes')) {
          database.prepare('DELETE FROM city_votes WHERE email_key = ?').run(key);
        }
        if (tableExists(database, 'rewards')) {
          database.prepare('DELETE FROM rewards WHERE subscriber_id = ?').run(subscriber.id);
        }
        if (tableExists(database, 'presale_codes')) {
          database.prepare('DELETE FROM presale_codes WHERE subscriber_id = ?').run(subscriber.id);
        }
        database
          .prepare(
            `DELETE FROM email_queue
             WHERE entity_id = ? AND template = 'subscriber-confirm'`,
          )
          .run(subscriber.id);
        database.prepare('DELETE FROM subscribers WHERE id = ?').run(subscriber.id);
      }

      recordAudit(
        database,
        clock,
        adminId,
        'personal_data_deleted',
        'person',
        subscriber?.id ?? randomUUID(),
      );
      return { deleted: Boolean(subscriber), ordersKept };
    })
    .immediate();
}
