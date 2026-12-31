// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { HomePage } from '../src/pages/HomePage.js';

describe('home page', () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('shows published tour and album content from the API', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            shows: [
              {
                slug: 'glasgow',
                city: 'Glasgow',
                country: 'UK',
                venue: 'Barrowland Ballroom',
                startsAt: '2027-03-14 19:30',
                doorsAt: '2027-03-14 18:30',
                timeZone: 'Europe/London',
                currency: 'GBP',
                saleState: 'on_sale',
                presaleAt: null,
                generalSaleAt: null,
                ticketTypes: [],
              },
            ],
            albums: [
              {
                slug: 'first-light',
                title: 'First Light',
                releasedOn: '2026-10-01',
                story: 'A debut record.',
                coverImage: '/images/first-light.webp',
                listenUrl: 'https://example.test/first-light',
              },
            ],
            cities: [],
            chatEnabled: false,
            paymentsMode: 'fake',
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      ),
    );

    render(<HomePage />);

    expect(await screen.findByText('Barrowland Ballroom')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Get tickets' })).toHaveAttribute(
      'href',
      '/shows/glasgow',
    );
    expect(screen.getByRole('heading', { name: 'First Light' })).toBeInTheDocument();
  });

  it('offers recovery when the public content endpoint is unavailable', async () => {
    const fetchMock = vi
      .fn()
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            shows: [],
            albums: [],
            cities: [],
            chatEnabled: false,
            paymentsMode: 'fake',
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      );
    vi.stubGlobal('fetch', fetchMock);
    render(<HomePage />);

    fireEvent.click(await screen.findByRole('button', { name: 'Try again' }));

    await waitFor(() => {
      expect(screen.getByText(/Tour details are being prepared/)).toBeInTheDocument();
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('labels tour sale states and low ticket availability', async () => {
    const saleStates = [
      'coming_soon',
      'presale',
      'on_sale',
      'sold_out',
      'cancelled',
      'past',
    ] as const;
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            shows: saleStates.map((saleState, index) => ({
              slug: `show-${index}`,
              city: `City ${index}`,
              country: 'GB',
              venue: `Venue ${index}`,
              startsAt: '2027-03-14 19:30',
              doorsAt: '2027-03-14 18:30',
              timeZone: 'Europe/London',
              currency: 'GBP',
              saleState,
              presaleAt: null,
              generalSaleAt: null,
              ticketTypes:
                index === 2
                  ? [
                      {
                        id: '00000000-0000-4000-8000-000000000001',
                        name: 'Standing',
                        priceMinor: 3500,
                        maxPerOrder: 6,
                        availability: 'low',
                        left: 3,
                      },
                    ]
                  : [],
            })),
            albums: [],
            cities: [],
            chatEnabled: false,
            paymentsMode: 'fake',
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      ),
    );

    render(<HomePage />);

    for (const saleState of saleStates.filter((state) => state !== 'on_sale')) {
      expect(await screen.findByText(saleState.replaceAll('_', ' '))).toBeInTheDocument();
    }
    expect(screen.getByRole('link', { name: 'Get tickets' })).toBeInTheDocument();
    expect(screen.getByText('Only 3 left')).toBeInTheDocument();
  });
});
