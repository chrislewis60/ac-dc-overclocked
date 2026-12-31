import { describe, expect, it } from 'vitest';
import { assertContractResponse } from './contract.js';

describe('OpenAPI response contract helper', () => {
  it('accepts a response that satisfies the declared schema', () => {
    expect(() =>
      assertContractResponse('get', '/site', 200, {
        shows: [],
        albums: [],
        cities: [],
        chatEnabled: false,
        paymentsMode: 'fake',
      }),
    ).not.toThrow();
  });

  it('rejects response data outside the declared schema', () => {
    expect(() =>
      assertContractResponse('get', '/site', 200, {
        shows: [],
        albums: [],
        cities: [],
        chatEnabled: 'false',
        paymentsMode: 'fake',
      }),
    ).toThrow(/OpenAPI contract mismatch/);
  });
});
