import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Compass, Send, XCircle } from 'lucide-react';
import { cancelRequest, fetchMyRequests } from '../api/requests.js';
import RequestCard from '../components/RequestCard.jsx';
import { Alert } from '../components/ui/Feedback.jsx';
import { EmptyState, ErrorState, RequestListSkeleton } from '../components/ui/States.jsx';
import ConfirmDialog from '../components/ui/ConfirmDialog.jsx';
import { PageEntrance } from '../components/ui/MotionPrimitives.jsx';

const FILTERS = [
  { key: 'ALL', label: 'All' },
  { key: 'OPEN', label: 'Pending & Approved' },
  { key: 'ACTIVE', label: 'Active' },
  { key: 'CLOSED', label: 'Closed' },
];

export default function MyRequests() {
  const [reload, setReload] = useState(0);
  const [filter, setFilter] = useState('ALL');
  const [result, setResult] = useState({ reload: null, requests: [], error: '' });
  const [actionError, setActionError] = useState('');
  const [confirmTarget, setConfirmTarget] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const loading = result.reload !== reload;

  useEffect(() => {
    let cancelled = false;

    fetchMyRequests()
      .then((requests) => {
        if (!cancelled) {
          setResult({ reload, requests: requests || [], error: '' });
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

  const counts = useMemo(() => {
    const list = result.requests;
    return {
      ALL: list.length,
      OPEN: list.filter((r) => r.status === 'PENDING' || r.status === 'APPROVED').length,
      ACTIVE: list.filter((r) => r.status === 'ACTIVE').length,
      CLOSED: list.filter((r) => ['RETURNED', 'DECLINED', 'CANCELLED'].includes(r.status)).length,
      OVERDUE: list.filter((r) => r.isOverdue).length,
    };
  }, [result.requests]);

  const visibleRequests = useMemo(() => {
    if (filter === 'OPEN') {
      return result.requests.filter((r) => r.status === 'PENDING' || r.status === 'APPROVED');
    }
    if (filter === 'ACTIVE') {
      return result.requests.filter((r) => r.status === 'ACTIVE');
    }
    if (filter === 'CLOSED') {
      return result.requests.filter((r) => ['RETURNED', 'DECLINED', 'CANCELLED'].includes(r.status));
    }
    return result.requests;
  }, [result.requests, filter]);

  async function confirmCancel() {
    if (!confirmTarget) return;
    setActionError('');
    setBusyId(confirmTarget.id);

    try {
      await cancelRequest(confirmTarget.id);
      setConfirmTarget(null);
      setReload((n) => n + 1);
    } catch (err) {
      setConfirmTarget(null);
      setActionError(err.message || 'Could not cancel this request.');
    } finally {
      setBusyId(null);
    }
  }

  return (
    <PageEntrance>
      <section aria-labelledby="my-requests-title">
        <div className="sc-page-head">
          <div>
            <div className="sc-page-head__eyebrow">
              <Send size={14} aria-hidden="true" />
              <span>Borrowing Tracker</span>
            </div>
            <h1 id="my-requests-title" className="sc-page-head__title">
              My Requests
            </h1>
            <p className="sc-page-head__subtitle">
              Track every item you have requested to borrow, check approval progress, and cancel plans if needed.
            </p>
          </div>

          <div className="sc-page-head__actions">
            <Link className="sc-btn sc-btn--secondary" to="/browse">
              <Compass />
              <span>Browse Items</span>
            </Link>
          </div>
        </div>

        {/* Summary Strip */}
        {!loading && !result.error && result.requests.length > 0 && (
          <div className="sc-stat-strip" aria-label="Request summary">
            <div className="sc-stat-card">
              <span className="sc-stat-card__label">Total Sent</span>
              <span className="sc-stat-card__value">{counts.ALL}</span>
            </div>
            <div className="sc-stat-card sc-stat-card--accent">
              <span className="sc-stat-card__label">Pending / Approved</span>
              <span className="sc-stat-card__value">{counts.OPEN}</span>
            </div>
            <div className="sc-stat-card">
              <span className="sc-stat-card__label">Currently Active</span>
              <span className="sc-stat-card__value">{counts.ACTIVE}</span>
            </div>
            {counts.OVERDUE > 0 && (
              <div className="sc-stat-card sc-stat-card--warn">
                <span className="sc-stat-card__label">Overdue Returns</span>
                <span className="sc-stat-card__value">{counts.OVERDUE}</span>
              </div>
            )}
          </div>
        )}

        {actionError && (
          <div style={{ marginBottom: 20 }}>
            <Alert variant="error">{actionError}</Alert>
          </div>
        )}

        {!loading && !result.error && result.requests.length > 0 && (
          <div className="sc-toolbar-bar">
            <div className="sc-pills" role="group" aria-label="Filter sent requests">
              {FILTERS.map((f) => (
                <button
                  key={f.key}
                  type="button"
                  className={`sc-pill${filter === f.key ? ' sc-pill--active' : ''}`}
                  onClick={() => setFilter(f.key)}
                >
                  <span>{f.label}</span>
                  <span className="sc-pill__count">{counts[f.key]}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {loading && <RequestListSkeleton count={3} />}

        {!loading && result.error && (
          <ErrorState
            title="Could not load your requests"
            message={result.error}
            onRetry={() => setReload((n) => n + 1)}
          />
        )}

        {!loading && !result.error && result.requests.length === 0 && (
          <EmptyState
            icon={Send}
            title="No borrowing requests yet"
            description="When you request an item from someone in your community, its live status and handoff timeline will appear here."
            actions={
              <Link to="/browse" className="sc-btn sc-btn--brand">
                <Compass />
                <span>Explore Community Items</span>
              </Link>
            }
          />
        )}

        {!loading && !result.error && result.requests.length > 0 && visibleRequests.length === 0 && (
          <EmptyState
            icon={Send}
            title="No requests in this view"
            description="Switch tabs to view your other borrowing requests."
            actions={
              <button type="button" className="sc-btn sc-btn--secondary" onClick={() => setFilter('ALL')}>
                Show all requests
              </button>
            }
          />
        )}

        {!loading && !result.error && visibleRequests.length > 0 && (
          <div className="sc-request-list">
            {visibleRequests.map((request) => {
              const canCancel = request.status === 'PENDING' || request.status === 'APPROVED';
              const isBusy = busyId === request.id;

              return (
                <RequestCard
                  key={request.id}
                  request={request}
                  perspective="borrower"
                  actions={
                    canCancel ? (
                      <button
                        type="button"
                        className="sc-btn sc-btn--danger sc-btn--sm"
                        disabled={isBusy}
                        onClick={() => setConfirmTarget(request)}
                      >
                        {isBusy ? (
                          <span className="sc-spinner" aria-hidden="true" />
                        ) : (
                          <XCircle />
                        )}
                        <span>{isBusy ? 'Cancelling...' : 'Cancel request'}</span>
                      </button>
                    ) : null
                  }
                />
              );
            })}
          </div>
        )}
      </section>

      <ConfirmDialog
        open={Boolean(confirmTarget)}
        tone="danger"
        title="Cancel this borrowing request?"
        description={`You are cancelling your request for “${confirmTarget?.item?.title ?? ''}”. Cancelled requests cannot be reopened, though you can submit a new request later.`}
        confirmLabel="Cancel request"
        cancelLabel="Keep request"
        busy={Boolean(busyId)}
        onConfirm={confirmCancel}
        onCancel={() => setConfirmTarget(null)}
      />
    </PageEntrance>
  );
}
