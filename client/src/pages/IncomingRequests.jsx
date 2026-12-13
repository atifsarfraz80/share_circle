import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  approveRequest,
  declineRequest,
  collectRequest,
  returnRequest,
  fetchIncomingRequests
} from '../api/requests.js';
import './Requests.css';

function formatDate(date) {
  if (!date) return 'N/A';

  const dateOnly = date.slice(0, 10);
  const [year, month, day] = dateOnly.split('-');

  return `${day}/${month}/${year}`;
}

export default function IncomingRequests() {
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

    fetchIncomingRequests()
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

  async function handleAction(request, action, actionName) {
    const confirmed = window.confirm(
      `Are you sure you want to ${actionName.toLowerCase()} this request?`
    );

    if (!confirmed) return;

    setActionError('');
    setBusyId(request.id);

    try {
      await action(request.id);
      setReload((n) => n + 1);
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  function renderActions(request) {
    const busy = busyId === request.id;

    if (request.status === 'PENDING') {
      return (
        <>
          <button
            type="button"
            className="btn"
            disabled={busy}
            onClick={() => handleAction(request, approveRequest, 'Approve')}
          >
            Approve
          </button>

          <button
            type="button"
            className="btn btn--danger"
            disabled={busy}
            onClick={() => handleAction(request, declineRequest, 'Decline')}
          >
            Decline
          </button>
        </>
      );
    }

    if (request.status === 'APPROVED') {
      return (
        <button
          type="button"
          className="btn"
          disabled={busy}
          onClick={() => handleAction(request, collectRequest, 'Mark as collected')}
        >
          Mark as collected
        </button>
      );
    }

    if (request.status === 'ACTIVE') {
      return (
        <button
          type="button"
          className="btn"
          disabled={busy}
          onClick={() => handleAction(request, returnRequest, 'Mark as returned')}
        >
          Mark as returned
        </button>
      );
    }

    return null;
  }

  return (
    <section>
      <div className="page-head">
        <h1>Incoming Requests</h1>
        <Link className="btn btn--ghost" to="/">
          Browse items
        </Link>
      </div>

      {actionError && (
        <p className="status status--error">{actionError}</p>
      )}

      {loading && (
        <p className="status">Loading incoming requests...</p>
      )}

      {!loading && result.error && (
        <p className="status status--error">{result.error}</p>
      )}

      {!loading && !result.error && result.requests.length === 0 && (
        <p className="status">
          You have not received any borrowing requests yet.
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
                <strong>Borrower:</strong> {request.borrower.name}
              </p>

              <p>
                <strong>Borrowing period:</strong>{' '}
                {formatDate(request.startDate)} – {formatDate(request.endDate)}
              </p>

              {request.message && (
                <p>
                  <strong>Borrower's message:</strong> {request.message}
                </p>
              )}

              {request.isOverdue && (
                <p className="request-card__overdue">
                  This request is overdue.
                </p>
              )}

              <div className="request-card__actions">
                {renderActions(request)}
                {busyId === request.id && (
                  <span className="status">Updating...</span>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
