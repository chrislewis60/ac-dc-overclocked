import { defineConfig, devices } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { dirname, resolve, sep } from 'node:path';

const dataDirectory = resolve('.data');
const databasePointer = resolve(dataDirectory, 'e2e-current');
const databaseName = readFileSync(databasePointer, 'utf8').trim();
if (!/^e2e-[0-9a-f-]+\.sqlite$/.test(databaseName)) {
  throw new Error('The browser-test database name is invalid.');
}
const databasePath = resolve(dataDirectory, databaseName);
if (dirname(databasePath) !== dataDirectory || !databasePath.startsWith(`${dataDirectory}${sep}`)) {
  throw new Error('The browser-test database must be inside .data.');
}

const automationMode = process.env.AUTOMATION_MODE;
if (automationMode && automationMode !== 'demo' && automationMode !== 'visual') {
  throw new Error('AUTOMATION_MODE must be demo or visual.');
}

export default defineConfig({
  testDir: './tests/e2e',
  testMatch: automationMode ? new RegExp(`${automationMode}\\.spec\\.ts$`) : undefined,
  testIgnore: automationMode ? undefined : ['**/demo.spec.ts', '**/visual.spec.ts'],
  outputDir: automationMode ? `test-results/${automationMode}` : undefined,
  fullyParallel: false,
  workers: 1,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: 'http://127.0.0.1:5173',
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: [
    {
      command: 'npm run dev --workspace @overclocked/api',
      url: 'http://127.0.0.1:3000/api/site',
      reuseExistingServer: false,
      env: {
        NODE_ENV: 'test',
        PORT: '3000',
        HOST: '127.0.0.1',
        DATABASE_PATH: databasePath,
        APP_ORIGIN: 'http://127.0.0.1:5173',
        SESSION_SECRET: 'e2e-session-secret-that-is-long-and-not-real',
        TOKEN_SECRET: 'e2e-token-secret-that-is-long-and-not-real',
        ALLOW_INSECURE_COOKIES: 'true',
        PAYMENTS: 'fake',
        CHAT: 'fake',
      },
      timeout: 30_000,
    },
    {
      command: 'npm run dev --workspace @overclocked/web',
      url: 'http://127.0.0.1:5173',
      reuseExistingServer: false,
      timeout: 30_000,
    },
  ],
});
