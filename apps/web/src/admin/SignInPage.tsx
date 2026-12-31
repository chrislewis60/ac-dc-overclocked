import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { signInAdmin } from '../api/client.js';

export function SignInPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await signInAdmin(email, password);
      navigate('/admin', { replace: true });
    } catch (cause) {
      setPassword('');
      setError(
        cause instanceof Error
          ? cause.message
          : 'Sign-in failed. Check your connection and try again.',
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main id="main" className="admin-sign-in">
      <Link to="/" className="admin-back-link">
        Back to Overclocked
      </Link>
      <section className="admin-panel" aria-labelledby="sign-in-title">
        <p className="eyebrow">Private area</p>
        <h1 id="sign-in-title">Admin sign in</h1>
        <p>Sign in to manage shows, albums and subscriber data.</p>
        <form onSubmit={submit}>
          <label htmlFor="admin-email">Email address</label>
          <input
            autoComplete="username"
            id="admin-email"
            name="email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
          <label htmlFor="admin-password">Password</label>
          <input
            autoComplete="current-password"
            id="admin-password"
            name="password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
          {error && (
            <p className="admin-error" role="alert">
              {error}
            </p>
          )}
          <button className="button" type="submit" disabled={submitting}>
            {submitting ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
      </section>
    </main>
  );
}
