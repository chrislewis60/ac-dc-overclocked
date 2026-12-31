import { useState, type FormEvent } from 'react';
import { marketingConsentText } from '@overclocked/shared';
import { ApiError, subscribeToUpdates } from '../api/client.js';

interface SignUpFormProps {
  source?: string;
  referralCode?: string;
}

export function SignUpForm({ source, referralCode }: SignUpFormProps) {
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setMessage('');
    setError('');
    try {
      await subscribeToUpdates({
        email,
        consent: true,
        ...(source ? { source } : {}),
        ...(referralCode ? { referralCode } : {}),
      });
      setMessage('Check your inbox for a confirmation link.');
    } catch (caught) {
      setError(
        caught instanceof ApiError
          ? caught.problem.detail
          : 'We could not submit your sign-up. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="signup-form" onSubmit={handleSubmit}>
      <div>
        <label htmlFor="signup-email">Email address</label>
        <input
          id="signup-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          maxLength={254}
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
      </div>
      <div className="signup-consent">
        <input
          id="signup-consent"
          name="consent"
          type="checkbox"
          required
          checked={consent}
          onChange={(event) => setConsent(event.target.checked)}
        />
        <label htmlFor="signup-consent">{marketingConsentText}</label>
      </div>
      <button className="button" type="submit" disabled={submitting || !consent}>
        {submitting ? 'Joining…' : 'Join the list'}
      </button>
      <p className="status" role="status" aria-live="polite">
        {message}
      </p>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}
