import { useEffect, useState } from 'react';
import { getAdminSummary, type AdminSummary } from '../api/client.js';

export default function DashboardPage() {
  const [summary, setSummary] = useState<AdminSummary | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  async function loadSummary() {
    setLoading(true);
    setError('');
    try {
      setSummary(await getAdminSummary());
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not load the dashboard.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadSummary();
  }, []);

  return (
    <main id="admin-main" className="admin-content">
      <p className="eyebrow">Operations</p>
      <h1>Dashboard</h1>
      {loading && <p role="status">Loading dashboard…</p>}
      {error && (
        <div>
          <p className="admin-error" role="alert">
            {error}
          </p>
          <button type="button" className="button" onClick={() => void loadSummary()}>
            Try again
          </button>
        </div>
      )}
      {summary && !loading && (
        <>
          <section aria-labelledby="sales-heading">
            <h2 id="sales-heading">Ticket sales</h2>
            <div className="admin-stat-grid">
              <article className="admin-stat">
                <h3>Paid orders</h3>
                <p>{summary.sales.orders}</p>
              </article>
              <article className="admin-stat">
                <h3>Tickets sold</h3>
                <p>{summary.sales.tickets}</p>
              </article>
              <article className="admin-stat">
                <h3>Revenue</h3>
                {summary.sales.revenueByCurrency.length === 0 ? (
                  <p>No paid orders yet</p>
                ) : (
                  <ul>
                    {summary.sales.revenueByCurrency.map((total) => (
                      <li key={total.currency}>
                        {new Intl.NumberFormat(undefined, {
                          style: 'currency',
                          currency: total.currency,
                        }).format(total.revenueMinor / 100)}
                      </li>
                    ))}
                  </ul>
                )}
              </article>
            </div>
          </section>
          <section aria-labelledby="audience-heading">
            <h2 id="audience-heading">Active subscribers by source</h2>
            {summary.subscribersBySource.length === 0 ? (
              <p>No confirmed subscribers yet.</p>
            ) : (
              <ul className="admin-source-list">
                {summary.subscribersBySource.map(({ source, count }) => (
                  <li key={source}>
                    <span>{source}</span>
                    <strong>{count}</strong>
                  </li>
                ))}
              </ul>
            )}
          </section>
          <section aria-labelledby="health-heading">
            <h2 id="health-heading">Needs attention</h2>
            <ul className="admin-source-list">
              <li>
                <span>Orders requiring review</span>
                <strong>{summary.ordersNeedingAttention}</strong>
              </li>
              <li>
                <span>Failed emails</span>
                <strong>{summary.failedEmails}</strong>
              </li>
              <li>
                <span>AI chat requests</span>
                <strong>{summary.chatUsage.requests}</strong>
              </li>
            </ul>
          </section>
        </>
      )}
    </main>
  );
}
