import { createHmac, randomBytes } from 'node:crypto';
import type Database from 'better-sqlite3';
import type { Request, RequestHandler, Response } from 'express';
import { emailKey } from '@overclocked/shared';
import type { AppConfig } from '../config.js';
import { HttpError } from '../http/errors.js';
import type { Clock } from '../services/clock.js';
import { verifyPasswordOrDummy } from './passwords.js';

const IDLE_LIMIT_MS = 30 * 60 * 1000;
const TOTAL_LIMIT_MS = 12 * 60 * 60 * 1000;
const SECURE_COOKIE_NAME = '__Host-oc_admin';
const LOCAL_COOKIE_NAME = 'oc_admin_dev';

interface AdminRow {
  id: string;
  email: string;
  password_hash: string;
  disabled_at: string | null;
}

interface SessionRow {
  id: string;
  email: string;
  created_at: string;
  last_seen_at: string;
  expires_at: string;
  disabled_at: string | null;
}

export interface AdminIdentity {
  id: string;
  email: string;
}

function hashToken(token: string, secret: string): string {
  return createHmac('sha256', secret).update(token).digest('hex');
}

export function adminCookieName(config: AppConfig): string {
  return config.secureCookies ? SECURE_COOKIE_NAME : LOCAL_COOKIE_NAME;
}

function readCookie(request: Request, name: string): string | undefined {
  const cookies = request.headers.cookie?.split(';') ?? [];
  for (const cookie of cookies) {
    const [key, ...parts] = cookie.trim().split('=');
    if (key === name) {
      return parts.join('=') || undefined;
    }
  }
  return undefined;
}

export function serializeAdminCookie(
  config: AppConfig,
  token: string,
  maxAgeSeconds = TOTAL_LIMIT_MS / 1000,
): string {
  const attributes = [
    `${adminCookieName(config)}=${token}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Strict',
    `Max-Age=${maxAgeSeconds}`,
  ];
  if (config.secureCookies) {
    attributes.push('Secure');
  }
  return attributes.join('; ');
}

export class AdminSessions {
  constructor(
    private readonly database: Database.Database,
    private readonly config: AppConfig,
    private readonly clock: Clock,
  ) {}

  async authenticate(email: string, password: string): Promise<AdminIdentity | undefined> {
    const admin = this.database
      .prepare<[string], AdminRow>(
        `SELECT id, email, password_hash, disabled_at
         FROM admins WHERE email_key = ?`,
      )
      .get(emailKey(email));
    const passwordMatches = await verifyPasswordOrDummy(password, admin?.password_hash);
    if (!admin || admin.disabled_at || !passwordMatches) {
      return undefined;
    }
    return { id: admin.id, email: admin.email };
  }

  create(adminId: string): string {
    const token = randomBytes(32).toString('base64url');
    const now = this.clock.now();
    const expiresAt = new Date(now.getTime() + TOTAL_LIMIT_MS);
    this.database
      .prepare(
        `INSERT INTO admin_sessions (token_hash, admin_id, created_at, last_seen_at, expires_at)
         VALUES (?, ?, ?, ?, ?)`,
      )
      .run(
        hashToken(token, this.config.sessionSecret),
        adminId,
        now.toISOString(),
        now.toISOString(),
        expiresAt.toISOString(),
      );
    return token;
  }

  resolve(token: string): AdminIdentity | undefined {
    const tokenHash = hashToken(token, this.config.sessionSecret);
    const session = this.database
      .prepare<[string], SessionRow>(
        `SELECT admins.id, admins.email, admins.disabled_at, sessions.created_at,
                sessions.last_seen_at, sessions.expires_at
         FROM admin_sessions sessions
         JOIN admins ON admins.id = sessions.admin_id
         WHERE sessions.token_hash = ?`,
      )
      .get(tokenHash);
    if (!session) {
      return undefined;
    }
    const now = this.clock.now();
    const idleFor = now.getTime() - new Date(session.last_seen_at).getTime();
    if (
      session.disabled_at ||
      new Date(session.expires_at).getTime() <= now.getTime() ||
      idleFor >= IDLE_LIMIT_MS
    ) {
      this.database.prepare('DELETE FROM admin_sessions WHERE token_hash = ?').run(tokenHash);
      return undefined;
    }
    this.database
      .prepare('UPDATE admin_sessions SET last_seen_at = ? WHERE token_hash = ?')
      .run(now.toISOString(), tokenHash);
    return { id: session.id, email: session.email };
  }

  remove(token: string): void {
    this.database
      .prepare('DELETE FROM admin_sessions WHERE token_hash = ?')
      .run(hashToken(token, this.config.sessionSecret));
  }
}

export function requireAdminSession(sessions: AdminSessions, config: AppConfig): RequestHandler {
  return (request, response, next) => {
    const token = readCookie(request, adminCookieName(config));
    const identity = token ? sessions.resolve(token) : undefined;
    if (!identity) {
      next(new HttpError(401, 'admin_session_required', 'Sign in to continue.'));
      return;
    }
    response.locals.admin = identity;
    next();
  };
}

export function getAdminIdentity(response: Response): AdminIdentity {
  const value: unknown = response.locals.admin;
  if (
    typeof value !== 'object' ||
    value === null ||
    !('id' in value) ||
    typeof value.id !== 'string' ||
    !('email' in value) ||
    typeof value.email !== 'string'
  ) {
    throw new Error('Admin session is not available');
  }
  return { id: value.id, email: value.email };
}

export function adminTokenFromRequest(request: Request, config: AppConfig): string | undefined {
  return readCookie(request, adminCookieName(config));
}
