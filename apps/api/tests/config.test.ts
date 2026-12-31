import { describe, expect, it } from 'vitest';
import { loadConfig } from '../src/config.js';

const validEnvironment = {
  NODE_ENV: 'development',
  SESSION_SECRET: 's'.repeat(40),
  TOKEN_SECRET: 't'.repeat(40),
};

describe('loadConfig', () => {
  it('rejects missing secrets instead of starting with weak defaults', () => {
    expect(() => loadConfig({ NODE_ENV: 'development' })).toThrow(/SESSION_SECRET/);
    expect(() =>
      loadConfig({ NODE_ENV: 'development', SESSION_SECRET: validEnvironment.SESSION_SECRET }),
    ).toThrow(/TOKEN_SECRET/);
  });

  it('uses offline fakes unless an integration is explicitly selected', () => {
    expect(loadConfig(validEnvironment)).toMatchObject({
      payments: 'fake',
      chat: 'fake',
      emailSender: 'file',
    });
  });

  it('refuses live Stripe keys even when Stripe mode is selected', () => {
    expect(() =>
      loadConfig({
        ...validEnvironment,
        PAYMENTS: 'stripe',
        STRIPE_SECRET_KEY: 'sk_live_not-a-real-key',
      }),
    ).toThrow(/live Stripe keys are not supported/i);
  });

  it('refuses the local insecure-cookie exception in production', () => {
    expect(() =>
      loadConfig({
        NODE_ENV: 'production',
        SESSION_SECRET: validEnvironment.SESSION_SECRET,
        TOKEN_SECRET: validEnvironment.TOKEN_SECRET,
        ALLOW_INSECURE_COOKIES: 'true',
      }),
    ).toThrow(/insecure cookies/i);
  });
});
