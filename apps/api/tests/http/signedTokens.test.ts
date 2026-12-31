import { describe, expect, it } from 'vitest';
import { createSignedTokenService } from '../../src/http/signedTokens.js';

describe('signed token service', () => {
  const start = new Date('2026-12-31T20:00:00.000Z');

  it('rejects a token presented for another purpose', () => {
    const tokens = createSignedTokenService({
      currentSecret: 'current-secret-for-tests-that-is-long-enough',
      now: () => start,
    });
    const token = tokens.sign({ subscriberId: 'subscriber-1' }, 'subscriber-confirm', 60);

    expect(() => tokens.verify(token, 'unsubscribe')).toThrow(/invalid or expired token/i);
  });

  it('rejects expired tokens', () => {
    let now = start;
    const tokens = createSignedTokenService({
      currentSecret: 'current-secret-for-tests-that-is-long-enough',
      now: () => now,
    });
    const token = tokens.sign({ orderId: 'order-1' }, 'order-access', 60);
    now = new Date(start.getTime() + 60_000);

    expect(() => tokens.verify(token, 'order-access')).toThrow(/invalid or expired token/i);
  });

  it('rejects altered tokens', () => {
    const tokens = createSignedTokenService({
      currentSecret: 'current-secret-for-tests-that-is-long-enough',
      now: () => start,
    });
    const token = tokens.sign({ subscriberId: 'subscriber-1' }, 'subscriber-confirm', 60);
    const altered = `${token.slice(0, -1)}${token.endsWith('a') ? 'b' : 'a'}`;

    expect(() => tokens.verify(altered, 'subscriber-confirm')).toThrow(/invalid or expired token/i);
  });

  it('accepts a token signed with the configured previous secret', () => {
    const issuedByPrevious = createSignedTokenService({
      currentSecret: 'previous-secret-for-tests-that-is-long-enough',
      now: () => start,
    });
    const token = issuedByPrevious.sign({ subscriberId: 'subscriber-1' }, 'subscriber-confirm', 60);
    const duringRotation = createSignedTokenService({
      currentSecret: 'current-secret-for-tests-that-is-long-enough',
      previousSecret: 'previous-secret-for-tests-that-is-long-enough',
      now: () => start,
    });

    expect(duringRotation.verify(token, 'subscriber-confirm')).toMatchObject({
      subscriberId: 'subscriber-1',
    });
  });
});
