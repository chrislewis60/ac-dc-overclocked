import { describe, expect, it } from 'vitest';
import { emailAddressSchema, emailKey, problemDetailsSchema } from './common.js';

describe('shared common rules', () => {
  it('normalises addresses only by trimming and lower-casing', () => {
    expect(emailKey('  Fan.Name+tag@Example.test  ')).toBe('fan.name+tag@example.test');
    expect(emailAddressSchema.safeParse('fan@example.test').success).toBe(true);
    expect(emailAddressSchema.safeParse('not-an-address').success).toBe(false);
  });

  it('rejects problem details with uncontracted fields', () => {
    expect(
      problemDetailsSchema.safeParse({
        type: 'about:blank',
        title: 'Request rejected',
        status: 400,
        detail: 'Invalid request.',
        code: 'invalid_request',
        requestId: 'request-1',
        email: 'fan@example.test',
      }).success,
    ).toBe(false);
  });
});
