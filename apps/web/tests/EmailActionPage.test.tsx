// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ConfirmPage } from '../src/pages/ConfirmPage.js';

describe('email confirmation page', () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('waits for a deliberate button press before confirming the address', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 204 }));
    vi.stubGlobal('fetch', fetchMock);
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/confirm#one-time-token']}>
        <ConfirmPage />
      </MemoryRouter>,
    );

    expect(fetchMock).not.toHaveBeenCalled();
    await user.click(screen.getByRole('button', { name: 'Confirm email' }));

    expect(await screen.findByRole('status')).toHaveTextContent('Email confirmed.');
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/subscribers/confirm',
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({ Authorization: 'Bearer one-time-token' }),
      }),
    );
  });
});
