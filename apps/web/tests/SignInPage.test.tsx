// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SignInPage } from '../src/admin/SignInPage.js';

describe('admin sign-in page', () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('reports an invalid login and allows a retry', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          type: 'about:blank',
          title: 'Sign-in failed',
          status: 401,
          detail: 'The email address or password is incorrect.',
          code: 'sign_in_failed',
          requestId: 'request-1',
        }),
        { status: 401, headers: { 'Content-Type': 'application/problem+json' } },
      ),
    );
    vi.stubGlobal('fetch', fetchMock);
    const user = userEvent.setup();

    render(
      <MemoryRouter initialEntries={['/admin/sign-in']}>
        <Routes>
          <Route path="/admin/sign-in" element={<SignInPage />} />
          <Route path="/admin" element={<h1>Dashboard</h1>} />
        </Routes>
      </MemoryRouter>,
    );

    await user.type(screen.getByLabelText('Email address'), 'admin@example.test');
    await user.type(screen.getByLabelText('Password'), 'wrong password');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'The email address or password is incorrect.',
    );
    expect(screen.getByLabelText('Email address')).toHaveValue('admin@example.test');
    expect(screen.getByLabelText('Password')).toHaveValue('');
  });

  it('navigates to the dashboard after a successful login', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(null, { status: 204 })));
    const user = userEvent.setup();

    render(
      <MemoryRouter initialEntries={['/admin/sign-in']}>
        <Routes>
          <Route path="/admin/sign-in" element={<SignInPage />} />
          <Route path="/admin" element={<h1>Dashboard</h1>} />
        </Routes>
      </MemoryRouter>,
    );

    await user.type(screen.getByLabelText('Email address'), 'admin@example.test');
    await user.type(screen.getByLabelText('Password'), 'correct horse battery staple');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByRole('heading', { name: 'Dashboard' })).toBeInTheDocument();
  });
});
