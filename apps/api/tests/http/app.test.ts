import { Writable } from 'node:stream';
import Database from 'better-sqlite3';
import pino from 'pino';
import request from 'supertest';
import { afterEach, describe, expect, it } from 'vitest';
import { loadConfig } from '../../src/config.js';
import { createApp } from '../../src/http/app.js';

describe('HTTP application', () => {
  const databases: Database.Database[] = [];

  afterEach(() => {
    for (const database of databases.splice(0)) {
      database.close();
    }
  });

  function createTestApp(rateLimitMax = 120, logLines: string[] = []) {
    const database = new Database(':memory:');
    databases.push(database);
    const stream = new Writable({
      write(chunk, _encoding, callback) {
        logLines.push(String(chunk));
        callback();
      },
    });
    const logger = pino({ level: 'info' }, stream);
    const config = loadConfig({
      NODE_ENV: 'test',
      SESSION_SECRET: 's'.repeat(40),
      TOKEN_SECRET: 't'.repeat(40),
      RATE_LIMIT_MAX: String(rateLimitMax),
    });
    return createApp({ config, database, logger });
  }

  it('reports a healthy database and returns a request ID', async () => {
    const response = await request(createTestApp()).get('/api/health');

    expect(response.status).toBe(200);
    expect(response.headers['x-request-id']).toMatch(/^[0-9a-f-]{36}$/i);
    expect(response.body).toEqual({ status: 'ok' });
  });

  it('returns problem details with a request ID for malformed JSON', async () => {
    const response = await request(createTestApp())
      .post('/api/unknown')
      .set('Origin', 'http://localhost:5173')
      .set('Content-Type', 'application/json')
      .send('{"unfinished":');

    expect(response.status).toBe(400);
    expect(response.headers['content-type']).toMatch(/application\/problem\+json/);
    expect(response.body).toMatchObject({
      code: 'invalid_json',
      requestId: response.headers['x-request-id'],
    });
  });

  it('refuses state-changing requests from another origin', async () => {
    const response = await request(createTestApp())
      .post('/api/unknown')
      .set('Origin', 'https://attacker.example')
      .send({});

    expect(response.status).toBe(403);
    expect(response.body.code).toBe('cross_origin_request');
  });

  it('sets security headers on API responses', async () => {
    const response = await request(createTestApp()).get('/api/health');

    expect(response.headers['x-content-type-options']).toBe('nosniff');
    expect(response.headers['content-security-policy']).toContain("default-src 'self'");
    expect(response.headers['x-frame-options']).toBe('DENY');
  });

  it('limits repeated API requests', async () => {
    const app = createTestApp(2);
    await request(app).get('/api/not-found');
    await request(app).get('/api/not-found');
    const response = await request(app).get('/api/not-found');

    expect(response.status).toBe(429);
    expect(response.headers['retry-after']).toBeDefined();
  });

  it('does not log email addresses or tokens from request URLs', async () => {
    const logLines: string[] = [];
    const app = createTestApp(120, logLines);
    await request(app).get('/api/not-found?email=fan%40example.test&token=private-token-value');

    const logs = logLines.join('');
    expect(logs).not.toContain('fan@example.test');
    expect(logs).not.toContain('private-token-value');
  });
});
