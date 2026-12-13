import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { cancelRequest, fetchMyRequests } from '../api/requests.js';
import './Requests.css';

function formatDate(date) {
  if (!date) return 'N/A';

  const dateOnly = date.slice(0, 10);
  const [year, month, day] = dateOnly.split('-');

  return `${day}/${month}/${year}`;
}

export default function MyRequests() {
  const [reload, setReload] = useState(0);
  const [result, setResult] = useState({
    reload: null,
    requests: [],
    error: ''
  });
  const [actionError, setActionError] = useState('');
  const [busyId, setBusyId] = useState(null);

  const loading = result.reload !== reload;

  useEffect(() => {
    let cancelled = false;

    fetchMyRequests()
      .then((requests) => {
        if (!cancelled) {
          setResult({ reload, requests, error: '' });
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setResult({ reload, requests: [], error: err.message });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [reload]);

  async function handleCancel(request) {
    if (!window.confirm('Are you sure you want to cancel this request?')) {
      return;
    }

    setActionError('');
    setBusyId(request.id);

    try {
      await cancelRequest(request.id);
      setReload((n) => n + 1);
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section>
      <div className="page-head">
        <h1>My Requests</h1>
        <Link className="btn btn--ghost" to="/">
          Browse items
        </Link>
      </div>

      {actionError && (
        <p className="status status--error">{actionError}</p>
      )}

      {loading && (
        <p className="status">Loading your requests...</p>
      )}

      {!loading && result.error && (
        <p className="status status--error">{result.error}</p>
      )}

      {!loading && !result.error && result.requests.length === 0 && (
        <p className="status">
          You have not made any borrowing requests yet.{' '}
          <Link to="/">Browse items</Link> to find something to borrow.
        </p>
      )}

      {!loading && !result.error && result.requests.length > 0 && (
        <div className="request-list">
          {result.requests.map((request) => (
            <article className="request-card" key={request.id}>
              <div className="request-card__header">
                <h2>
                  <Link to={`/items/${request.item.id}`}>
                    {request.item.title}
                  </Link>
                </h2>
                <span className="badge">{request.status}</span>
              </div>

              <p>
                <strong>Owner:</strong> {request.owner.name}
              </p>

              <p>
                <strong>Borrowing period:</strong>{' '}
                {formatDate(request.startDate)} – {formatDate(request.endDate)}
              </p>

              {request.message && (
                <p>
                  <strong>Your message:</strong> {request.message}
                </p>
              )}

              {request.isOverdue && (
                <p className="request-card__overdue">
                  This request is overdue.
                </p>
              )}

              {(request.status === 'PENDING' ||
                request.status === 'APPROVED') && (
                <button
                  type="button"
                  className="btn btn--danger"
                  disabled={busyId === request.id}
                  onClick={() => handleCancel(request)}
                >
                  {busyId === request.id ? 'Cancelling...' : 'Cancel request'}
                </button>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
