import { createHmac, randomUUID } from 'node:crypto';
import { resolve } from 'node:path';
import Database from 'better-sqlite3';
import request from 'supertest';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { loadConfig } from '../../src/config.js';
import { runMigrations } from '../../src/db/migrate.js';
import { createApp } from '../../src/http/app.js';
import { hashPassword } from '../../src/admin/passwords.js';
import { FakeClock } from '../../src/services/clock.js';

describe('admin sessions', () => {
  const databases: Database.Database[] = [];
  const startedAt = new Date('2026-12-31T20:00:00.000Z');
  const email = 'admin@example.test';
  const password = 'correct horse battery staple';
  let passwordHash: string;

  beforeAll(async () => {
    passwordHash = await hashPassword(password);
  });

  afterEach(() => {
    for (const database of databases.splice(0)) {
      database.close();
    }
  });

  function createAdminApp(options: { production?: boolean; disabled?: boolean } = {}) {
    const database = new Database(':memory:');
    databases.push(database);
    runMigrations(database, resolve('apps/api/src/db/migrations'));
    database
      .prepare(
        'INSERT INTO admins (id, email, email_key, password_hash, disabled_at) VALUES (?, ?, ?, ?, ?)',
      )
      .run(
        randomUUID(),
        email,
        email,
        passwordHash,
        options.disabled ? startedAt.toISOString() : null,
      );
    const clock = new FakeClock(startedAt);
    const config = loadConfig({
      NODE_ENV: options.production ? 'production' : 'test',
      SESSION_SECRET: 's'.repeat(40),
      TOKEN_SECRET: 't'.repeat(40),
      ...(options.production ? {} : { ALLOW_INSECURE_COOKIES: 'true' }),
    });
    return { app: createApp({ config, database, clock }), database, clock };
  }

  async function signIn(app: ReturnType<typeof createAdminApp>['app'], userEmail = email) {
    return request(app)
      .post('/api/admin/session')
      .set('Origin', 'http://localhost:5173')
      .send({ email: userEmail, password });
  }

  it('uses the same refusal for an unknown address and a wrong password', async () => {
    const { app } = createAdminApp();
    const unknown = await signIn(app, 'unknown@example.test');
    const wrong = await request(app)
      .post('/api/admin/session')
      .set('Origin', 'http://localhost:5173')
      .send({ email, password: 'not the password' });

    expect(unknown.status).toBe(401);
    expect(wrong.status).toBe(unknown.status);
    expect(wrong.body).toMatchObject({ code: unknown.body.code, detail: unknown.body.detail });
  });

  it('sets an HTTP-only same-site cookie and ends the server-side session on sign-out', async () => {
    const { app, database } = createAdminApp();
    const response = await signIn(app);
    const setCookie = response.headers['set-cookie']?.[0] ?? '';
    const cookie = setCookie.substring(0, setCookie.indexOf(';'));

    expect(response.status).toBe(204);
    expect(setCookie).toContain('oc_admin_dev=');
    expect(setCookie).toContain('HttpOnly');
    expect(setCookie).toContain('SameSite=Strict');
    expect(setCookie).not.toContain('Secure');
    const rawToken = cookie.slice(cookie.indexOf('=') + 1);
    const storedHash = database
      .prepare<[], { token_hash: string }>('SELECT token_hash FROM admin_sessions')
      .get();
    expect(storedHash?.token_hash).toBe(
      createHmac('sha256', 's'.repeat(40)).update(rawToken).digest('hex'),
    );
    await request(app).get('/api/admin/session').set('Cookie', cookie).expect(200);
    await request(app)
      .delete('/api/admin/session')
      .set('Origin', 'http://localhost:5173')
      .set('Cookie', cookie)
      .expect(204);
    await request(app).get('/api/admin/session').set('Cookie', cookie).expect(401);
  });

  it('uses a secure host cookie when the application runs in production', async () => {
    const { app } = createAdminApp({ production: true });
    const setCookie = (await signIn(app)).headers['set-cookie']?.[0] ?? '';

    expect(setCookie).toContain('__Host-oc_admin=');
    expect(setCookie).toContain('Secure');
    expect(setCookie).toContain('HttpOnly');
    expect(setCookie).toContain('Path=/');
    expect(setCookie).toContain('SameSite=Strict');
  });

  it('expires idle and total sessions and refuses disabled accounts', async () => {
    const idle = createAdminApp();
    const idleHeader = (await signIn(idle.app)).headers['set-cookie']?.[0] ?? '';
    const idleCookie = idleHeader.substring(0, idleHeader.indexOf(';'));
    idle.clock.advance(30 * 60 * 1000 + 1);
    await request(idle.app).get('/api/admin/session').set('Cookie', idleCookie).expect(401);

    const total = createAdminApp();
    const totalHeader = (await signIn(total.app)).headers['set-cookie']?.[0] ?? '';
    const totalCookie = totalHeader.substring(0, totalHeader.indexOf(';'));
    total.clock.advance(12 * 60 * 60 * 1000);
    await request(total.app).get('/api/admin/session').set('Cookie', totalCookie).expect(401);

    const disabled = createAdminApp({ disabled: true });
    expect((await signIn(disabled.app)).status).toBe(401);
  });

  it('limits repeated failed sign-in attempts', async () => {
    const { app } = createAdminApp();
    for (let attempt = 0; attempt < 5; attempt += 1) {
      await request(app)
        .post('/api/admin/session')
        .set('Origin', 'http://localhost:5173')
        .send({ email, password: 'wrong password' })
        .expect(401);
    }
    await request(app)
      .post('/api/admin/session')
      .set('Origin', 'http://localhost:5173')
      .send({ email, password: 'wrong password' })
      .expect(429);
  });
});
