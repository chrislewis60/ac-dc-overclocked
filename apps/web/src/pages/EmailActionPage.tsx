import { useState } from 'react';
import { useLocation } from 'react-router';
import { ApiError, completeSubscriberAction } from '../api/client.js';

interface EmailActionPageProps {
  action: 'confirm' | 'unsubscribe';
}

export function EmailActionPage({ action }: EmailActionPageProps) {
  const { hash } = useLocation();
  const token = hash.slice(1);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const isConfirmation = action === 'confirm';

  async function submit() {
    if (!token || busy) {
      return;
    }
    setBusy(true);
    setError('');
    try {
      await completeSubscriberAction(action, token);
      setMessage(isConfirmation ? 'Email confirmed.' : 'You have been unsubscribed.');
    } catch (caught) {
      setError(
        caught instanceof ApiError
          ? caught.problem.detail
          : 'We could not complete this request. Please try again.',
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <main id="main" className="section" tabIndex={-1}>
      <h1>{isConfirmation ? 'Confirm your email' : 'Unsubscribe'}</h1>
      <p>
        {isConfirmation
          ? 'Confirm that you want occasional Overclocked updates and ticket pre-sale emails.'
          : 'Stop receiving Overclocked updates and ticket pre-sale emails.'}
      </p>
      {!token && <p role="alert">This link is missing its token. Request a new email.</p>}
      {token && !message && (
        <button className="button" type="button" disabled={busy} onClick={() => void submit()}>
          {busy ? 'Please wait…' : isConfirmation ? 'Confirm email' : 'Unsubscribe'}
        </button>
      )}
      <p role="status" aria-live="polite">
        {message}
      </p>
      {error && <p role="alert">{error}</p>}
      <p>
        <a href="/">Return to Overclocked</a>
      </p>
    </main>
  );
}
