import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router';
import { signOutAdmin } from '../api/client.js';

interface AdminLayoutProps {
  email: string;
}

export function AdminLayout({ email }: AdminLayoutProps) {
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [signingOut, setSigningOut] = useState(false);

  async function signOut() {
    setError('');
    setSigningOut(true);
    try {
      await signOutAdmin();
      navigate('/admin/sign-in', { replace: true });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not sign out. Try again.');
      setSigningOut(false);
    }
  }

  return (
    <div className="admin-frame">
      <a className="skip-link" href="#admin-main">
        Skip to admin content
      </a>
      <header className="admin-header">
        <Link className="admin-brand" to="/admin">
          OVERCLOCKED <span>ADMIN</span>
        </Link>
        <p>{email}</p>
        <button
          type="button"
          className="button button-secondary"
          onClick={signOut}
          disabled={signingOut}
        >
          {signingOut ? 'Signing out…' : 'Sign out'}
        </button>
      </header>
      <nav className="admin-nav" aria-label="Admin navigation">
        <NavLink to="/admin" end>
          Dashboard
        </NavLink>
        <NavLink to="/admin/content/shows">Shows</NavLink>
        <NavLink to="/admin/content/albums">Albums</NavLink>
        <NavLink to="/admin/people">Subscribers</NavLink>
      </nav>
      {error && (
        <p className="admin-error admin-frame-error" role="alert">
          {error}
        </p>
      )}
      <Outlet />
    </div>
  );
}
