import { randomUUID } from 'node:crypto';
import type Database from 'better-sqlite3';
import type { Clock } from '../services/clock.js';

export type AuditAction = 'created' | 'updated' | 'deleted' | 'exported' | 'personal_data_deleted';
export type AuditEntityType = 'show' | 'ticket_type' | 'album' | 'subscribers' | 'person';

export function recordAudit(
  database: Database.Database,
  clock: Clock,
  adminId: string,
  action: AuditAction,
  entityType: AuditEntityType,
  entityId: string,
): void {
  database
    .prepare(
      `INSERT INTO audit_log (id, admin_id, action, entity_type, entity_id, at)
       VALUES (?, ?, ?, ?, ?, ?)`,
    )
    .run(randomUUID(), adminId, action, entityType, entityId, clock.now().toISOString());
}
