import { useState, type FormEvent } from 'react';
import {
  deleteAdminPerson,
  exportAdminSubscribers,
  type PersonDeletionResult,
} from '../api/client.js';

export default function PeoplePage() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [deletion, setDeletion] = useState<PersonDeletionResult | null>(null);

  async function exportList() {
    setBusy(true);
    setError('');
    setMessage('');
    try {
      const csv = await exportAdminSubscribers();
      const url = URL.createObjectURL(csv);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'overclocked-subscribers.csv';
      link.hidden = true;
      document.body.append(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      setMessage('The active subscriber CSV has been downloaded.');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not export subscribers.');
    } finally {
      setBusy(false);
    }
  }

  async function deletePerson(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (
      !window.confirm(
        'Delete this person’s subscription and related data? Sales records that need to be kept will remain.',
      )
    ) {
      return;
    }
    setBusy(true);
    setError('');
    setMessage('');
    setDeletion(null);
    try {
      const result = await deleteAdminPerson(email);
      setDeletion(result);
      setMessage(
        result.deleted
          ? 'Subscription data deleted and the address suppressed from future sign-ups.'
          : 'No matching subscription was found; the address is suppressed from future sign-ups.',
      );
      setEmail('');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not delete this person’s data.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main id="admin-main" className="admin-content">
      <p className="eyebrow">Audience</p>
      <h1>Subscribers</h1>
      <section className="admin-panel" aria-labelledby="export-title">
        <h2 id="export-title">Export active subscribers</h2>
        <p>
          Downloads a CSV containing confirmed, active subscribers only. The export is recorded in
          the audit log.
        </p>
        <button type="button" className="button" onClick={() => void exportList()} disabled={busy}>
          {busy ? 'Working…' : 'Download subscriber CSV'}
        </button>
      </section>
      <section className="admin-panel" aria-labelledby="delete-person-title">
        <h2 id="delete-person-title">Delete personal data</h2>
        <p>
          The subscription and related data will be removed. The address is retained only as a keyed
          suppression hash so it cannot be signed up again accidentally.
        </p>
        <form onSubmit={deletePerson}>
          <label htmlFor="person-email">Email address</label>
          <input
            id="person-email"
            name="email"
            type="email"
            autoComplete="email"
            maxLength={254}
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
          <button type="submit" className="button button-danger" disabled={busy}>
            {busy ? 'Working…' : 'Delete data'}
          </button>
        </form>
      </section>
      {error && (
        <p className="admin-error" role="alert">
          {error}
        </p>
      )}
      {message && (
        <p className="admin-success" role="status">
          {message}
        </p>
      )}
      {deletion && deletion.ordersKept.length > 0 && (
        <section className="admin-panel" aria-labelledby="retained-orders-title">
          <h2 id="retained-orders-title">Sales records retained</h2>
          <p>These orders were kept as sales records and may need separate retention review.</p>
          <ul>
            {deletion.ordersKept.map((order) => (
              <li key={order.id}>
                {order.showSlug}: {order.status}
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
