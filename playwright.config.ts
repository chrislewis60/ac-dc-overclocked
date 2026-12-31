import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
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
  webServer: {
    command: 'npm run dev',
    url: 'http://127.0.0.1:5173',
    reuseExistingServer: false,
    env: {
      NODE_ENV: 'test',
      PORT: '3000',
      HOST: '127.0.0.1',
      DATABASE_PATH: '.data/e2e.sqlite',
      APP_ORIGIN: 'http://127.0.0.1:5173',
      SESSION_SECRET: 'e2e-session-secret-that-is-long-and-not-real',
      TOKEN_SECRET: 'e2e-token-secret-that-is-long-and-not-real',
      ALLOW_INSECURE_COOKIES: 'true',
      PAYMENTS: 'fake',
      CHAT: 'fake',
    },
    timeout: 30_000,
  },
});
