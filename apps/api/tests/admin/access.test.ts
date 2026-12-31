import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import Database from 'better-sqlite3';
import request from 'supertest';
import { afterEach, describe, expect, it } from 'vitest';
import { parse } from 'yaml';
import { loadConfig } from '../../src/config.js';
import { runMigrations } from '../../src/db/migrate.js';
import { createApp } from '../../src/http/app.js';

type Method = 'get' | 'post' | 'put' | 'patch' | 'delete';

interface OpenApiDocument {
  paths: Record<string, Partial<Record<Method, { security?: Array<Record<string, string[]>> }>>>;
}

function sendUnauthenticated(app: ReturnType<typeof createApp>, method: Method, path: string) {
  const call = request(app)[method](path).set('Origin', 'http://localhost:5173');
  return method === 'post' || method === 'put' || method === 'patch' ? call.send({}) : call;
}

describe('admin route access', () => {
  const databases: Database.Database[] = [];

  afterEach(() => {
    for (const database of databases.splice(0)) {
      database.close();
    }
  });

  it('requires a session on every route secured by the OpenAPI contract', async () => {
    const database = new Database(':memory:');
    databases.push(database);
    runMigrations(database, resolve('apps/api/src/db/migrations'));
    const config = loadConfig({
      NODE_ENV: 'test',
      SESSION_SECRET: 's'.repeat(40),
      TOKEN_SECRET: 't'.repeat(40),
      ALLOW_INSECURE_COOKIES: 'true',
    });
    const app = createApp({ config, database });
    const contract = parse(
      readFileSync(resolve('specs/001-overclocked-website/contracts/openapi.yaml'), 'utf8'),
    ) as OpenApiDocument;
    const securedOperations = Object.entries(contract.paths).flatMap(([path, operations]) =>
      Object.entries(operations)
        .filter(([, operation]) =>
          operation?.security?.some((requirement) => 'adminSession' in requirement),
        )
        .map(([method]) => ({
          method: method as Method,
          path: path.replace(/\{[^}]+\}/g, 'shows'),
        })),
    );

    expect(securedOperations.length).toBeGreaterThan(0);
    for (const operation of securedOperations) {
      const response = await sendUnauthenticated(app, operation.method, `/api${operation.path}`);
      expect(response.status, `${operation.method.toUpperCase()} ${operation.path}`).toBe(401);
    }
  });
});
