import { describe, expect, it } from 'vitest';
import { calculateSaleState } from '../../src/content/saleState.js';

const start = new Date('2027-03-12T19:30:00.000Z');

describe('calculateSaleState', () => {
  it('returns every state in the public contract', () => {
    const now = new Date('2027-03-01T12:00:00.000Z');
    const base = {
      status: 'published' as const,
      startsAt: start,
      presaleAt: null,
      generalSaleAt: new Date('2027-03-01T10:00:00.000Z'),
      available: 10,
    };

    expect(
      calculateSaleState({ ...base, generalSaleAt: new Date('2027-03-02T10:00:00.000Z') }, now),
    ).toBe('coming_soon');
    expect(
      calculateSaleState(
        {
          ...base,
          presaleAt: new Date('2027-03-01T11:00:00.000Z'),
          generalSaleAt: new Date('2027-03-02T10:00:00.000Z'),
        },
        now,
      ),
    ).toBe('presale');
    expect(calculateSaleState(base, now)).toBe('on_sale');
    expect(calculateSaleState({ ...base, available: 0 }, now)).toBe('sold_out');
    expect(calculateSaleState({ ...base, status: 'cancelled' }, now)).toBe('cancelled');
    expect(
      calculateSaleState({ ...base, startsAt: new Date('2027-02-28T12:00:00.000Z') }, now),
    ).toBe('past');
  });

  it('opens pre-sale and general sale at their exact configured moments', () => {
    const presaleAt = new Date('2027-03-01T10:00:00.000Z');
    const generalSaleAt = new Date('2027-03-02T10:00:00.000Z');
    const show = {
      status: 'published' as const,
      startsAt: start,
      presaleAt,
      generalSaleAt,
      available: 10,
    };

    expect(calculateSaleState(show, new Date(presaleAt.getTime() - 1))).toBe('coming_soon');
    expect(calculateSaleState(show, presaleAt)).toBe('presale');
    expect(calculateSaleState(show, new Date(generalSaleAt.getTime() - 1))).toBe('presale');
    expect(calculateSaleState(show, generalSaleAt)).toBe('on_sale');
  });

  it('recalculates when the injected clock changes', () => {
    const show = {
      status: 'published' as const,
      startsAt: start,
      presaleAt: null,
      generalSaleAt: new Date('2027-03-02T10:00:00.000Z'),
      available: 10,
    };
    let now = new Date('2027-03-01T10:00:00.000Z');

    expect(calculateSaleState(show, now)).toBe('coming_soon');
    now = new Date('2027-03-02T10:00:00.000Z');
    expect(calculateSaleState(show, now)).toBe('on_sale');
  });
});
