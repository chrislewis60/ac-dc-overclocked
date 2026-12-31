// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SignUpForm } from '../src/components/SignUpForm.js';

describe('sign-up form', () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('requires unticked consent and confirms the request without revealing account status', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 202 }));
    vi.stubGlobal('fetch', fetchMock);
    const user = userEvent.setup();
    render(<SignUpForm source="homepage" />);

    expect(screen.getByRole('checkbox')).not.toBeChecked();
    expect(screen.getByRole('button', { name: 'Join the list' })).toBeDisabled();
    await user.type(screen.getByLabelText('Email address'), 'fan@example.test');
    await user.click(screen.getByRole('checkbox'));
    await user.click(screen.getByRole('button', { name: 'Join the list' }));

    expect(await screen.findByRole('status')).toHaveTextContent(
      'Check your inbox for a confirmation link.',
    );
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const request = fetchMock.mock.calls[0]![1] as RequestInit;
    expect(JSON.parse(request.body as string)).toEqual({
      email: 'fan@example.test',
      consent: true,
      source: 'homepage',
    });
  });

  it('keeps the email address and exposes a recoverable failure', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
    const user = userEvent.setup();
    render(<SignUpForm />);

    await user.type(screen.getByLabelText('Email address'), 'fan@example.test');
    await user.click(screen.getByRole('checkbox'));
    await user.click(screen.getByRole('button', { name: 'Join the list' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Please try again');
    expect(screen.getByLabelText('Email address')).toHaveValue('fan@example.test');
  });

  it('announces an in-progress submission and a rate-limit response', async () => {
    let respond!: (response: Response) => void;
    const fetchMock = vi.fn().mockReturnValue(
      new Promise<Response>((resolve) => {
        respond = resolve;
      }),
    );
    vi.stubGlobal('fetch', fetchMock);
    const user = userEvent.setup();
    render(<SignUpForm />);

    await user.type(screen.getByLabelText('Email address'), 'fan@example.test');
    await user.click(screen.getByRole('checkbox'));
    await user.click(screen.getByRole('button', { name: 'Join the list' }));
    expect(screen.getByRole('button', { name: 'Joining…' })).toBeDisabled();

    respond(
      new Response(
        JSON.stringify({
          type: 'about:blank',
          title: 'Request rejected',
          status: 429,
          detail: 'Too many sign-up attempts.',
          code: 'rate_limited',
          requestId: 'request-1',
        }),
        { status: 429, headers: { 'Content-Type': 'application/problem+json' } },
      ),
    );
    expect(await screen.findByRole('alert')).toHaveTextContent('Too many sign-up attempts.');
    expect(screen.getByLabelText('Email address')).toHaveValue('fan@example.test');
  });
});
