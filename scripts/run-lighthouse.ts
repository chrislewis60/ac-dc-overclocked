import { spawn } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { resolve } from 'node:path';
import { chromium } from '@playwright/test';
import { cleanupE2e } from './cleanup-e2e.js';

const pointer = resolve('.data/e2e-current');
if (existsSync(pointer)) {
  throw new Error('A browser-test database is already active. Finish that run before Lighthouse.');
}
if (!existsSync(resolve('apps/web/dist/index.html'))) {
  throw new Error('Build the website before running Lighthouse.');
}

await new Promise<void>((resolvePort, reject) => {
  const server = createServer();
  server.once('error', reject);
  server.listen(3000, '127.0.0.1', () => {
    server.close((error) => (error ? reject(error) : resolvePort()));
  });
});

process.env.AUTOMATION_MODE = 'demo';
await import('./prepare-e2e.js');

const database = readFileSync(pointer, 'utf8').trim();
if (!/^e2e-[0-9a-f-]+\.sqlite$/.test(database)) {
  throw new Error('The browser-test database name is invalid.');
}

try {
  const child = spawn(
    process.execPath,
    [resolve('node_modules/@lhci/cli/src/cli.js'), 'collect', '--config=lighthouserc.json'],
    {
      stdio: 'inherit',
      env: {
        ...process.env,
        CHROME_PATH: chromium.executablePath(),
        NODE_ENV: 'development',
        PORT: '3000',
        HOST: '127.0.0.1',
        DATABASE_PATH: resolve('.data', database),
        APP_ORIGIN: 'http://127.0.0.1:3000',
        SESSION_SECRET: 'lighthouse-session-secret-for-local-test-only',
        TOKEN_SECRET: 'lighthouse-token-secret-for-local-test-only',
        ALLOW_INSECURE_COOKIES: 'true',
        PAYMENTS: 'fake',
        CHAT: 'fake',
      },
    },
  );
  process.exitCode = await new Promise<number>((resolveExit, reject) => {
    child.once('error', reject);
    child.once('close', (code) => resolveExit(code ?? 1));
  });
} finally {
  if (!existsSync(pointer) || readFileSync(pointer, 'utf8').trim() !== database) {
    console.error('The browser-test database pointer changed; refusing to remove its files.');
    process.exitCode = 1;
  } else {
    cleanupE2e();
  }
}
