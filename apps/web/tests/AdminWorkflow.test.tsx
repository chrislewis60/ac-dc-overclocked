// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import DashboardPage from '../src/admin/DashboardPage.js';
import PeoplePage from '../src/admin/PeoplePage.js';
import ContentPage from '../src/admin/content/ContentPage.js';

describe('admin pages', () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('recovers from a dashboard error and shows grouped summary data', async () => {
    const fetchMock = vi
      .fn()
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            sales: { orders: 0, tickets: 0, revenueByCurrency: [] },
            subscribersBySource: [{ source: 'direct', count: 2 }],
            chatUsage: { requests: 0, inputTokens: 0, outputTokens: 0 },
            failedEmails: 0,
            ordersNeedingAttention: 0,
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      );
    vi.stubGlobal('fetch', fetchMock);
    const user = userEvent.setup();
    render(<DashboardPage />);

    expect(await screen.findByRole('alert')).toHaveTextContent('offline');
    await user.click(screen.getByRole('button', { name: 'Try again' }));

    expect(await screen.findByText('No paid orders yet')).toBeInTheDocument();
    expect(screen.getByText('direct')).toBeInTheDocument();
  });

  it('loads a content collection and provides an empty state', async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockResolvedValue(
          new Response('[]', { status: 200, headers: { 'Content-Type': 'application/json' } }),
        ),
    );
    render(
      <MemoryRouter initialEntries={['/admin/content/shows']}>
        <Routes>
          <Route path="/admin/content/:collection" element={<ContentPage />} />
        </Routes>
      </MemoryRouter>,
    );

    expect(await screen.findByText('No shows yet.')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Add a show' })).toBeInTheDocument();
  });

  it('creates an album through its labelled content form', async () => {
    const album = {
      id: '00000000-0000-4000-8000-000000000001',
      slug: 'cold-boot',
      title: 'Cold Boot',
      releasedOn: '2027-01-10',
      story: 'Debut record',
      coverImage: '/images/cold-boot.webp',
      listenUrl: null,
      sortOrder: 0,
      published: false,
    };
    const response = (body: unknown, status = 200) =>
      new Response(JSON.stringify(body), {
        status,
        headers: { 'Content-Type': 'application/json' },
      });
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(response([]))
      .mockResolvedValueOnce(response(album, 201))
      .mockResolvedValueOnce(response([album]));
    vi.stubGlobal('fetch', fetchMock);
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/admin/content/albums']}>
        <Routes>
          <Route path="/admin/content/:collection" element={<ContentPage />} />
        </Routes>
      </MemoryRouter>,
    );

    await user.type(await screen.findByLabelText('URL slug'), 'cold-boot');
    await user.type(screen.getByLabelText('Album title'), 'Cold Boot');
    await user.type(screen.getByLabelText('Release date'), '2027-01-10');
    await user.type(screen.getByLabelText('Cover image path'), '/images/cold-boot.webp');
    await user.click(screen.getByRole('button', { name: 'Save album' }));

    expect(await screen.findByText('Cold Boot')).toBeInTheDocument();
    expect(screen.getByText('Album saved.')).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it('confirms data deletion and explains suppression', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ deleted: true, ordersKept: [] }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      ),
    );
    vi.stubGlobal('confirm', vi.fn().mockReturnValue(true));
    const user = userEvent.setup();
    render(<PeoplePage />);

    await user.type(screen.getByLabelText('Email address'), 'fan@example.test');
    await user.click(screen.getByRole('button', { name: 'Delete data' }));

    expect(window.confirm).toHaveBeenCalledOnce();
    expect(await screen.findByRole('status')).toHaveTextContent(
      'Subscription data deleted and the address suppressed',
    );
  });

  it('keeps the email and makes no request when deletion is cancelled', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    vi.stubGlobal('confirm', vi.fn().mockReturnValue(false));
    const user = userEvent.setup();
    render(<PeoplePage />);

    await user.type(screen.getByLabelText('Email address'), 'fan@example.test');
    await user.click(screen.getByRole('button', { name: 'Delete data' }));

    expect(fetchMock).not.toHaveBeenCalled();
    expect(screen.getByLabelText('Email address')).toHaveValue('fan@example.test');
  });
});
