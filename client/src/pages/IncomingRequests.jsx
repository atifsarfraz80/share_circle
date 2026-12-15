import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  Inbox,
  Package,
  PackageCheck,
  RotateCcw,
  X,
} from 'lucide-react';
import {
  approveRequest,
  collectRequest,
  declineRequest,
  fetchIncomingRequests,
  returnRequest,
} from '../api/requests.js';
import RequestCard from '../components/RequestCard.jsx';
import { Alert } from '../components/ui/Feedback.jsx';
import { EmptyState, ErrorState, RequestListSkeleton } from '../components/ui/States.jsx';
import ConfirmDialog from '../components/ui/ConfirmDialog.jsx';
import { PageEntrance } from '../components/ui/MotionPrimitives.jsx';

const FILTERS = [
  { key: 'ALL', label: 'All' },
  { key: 'PENDING', label: 'Needs Review' },
  { key: 'APPROVED', label: 'Ready for Pickup' },
  { key: 'ACTIVE', label: 'Currently Out' },
  { key: 'CLOSED', label: 'Completed / Closed' },
];

export default function IncomingRequests() {
  const [reload, setReload] = useState(0);
  const [filter, setFilter] = useState('ALL');
  const [result, setResult] = useState({ reload: null, requests: [], error: '' });
  const [actionError, setActionError] = useState('');
  const [pendingAction, setPendingAction] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const loading = result.reload !== reload;

  useEffect(() => {
    let cancelled = false;

    fetchIncomingRequests()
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
      PENDING: list.filter((r) => r.status === 'PENDING').length,
      APPROVED: list.filter((r) => r.status === 'APPROVED').length,
      ACTIVE: list.filter((r) => r.status === 'ACTIVE').length,
      CLOSED: list.filter((r) => ['RETURNED', 'DECLINED', 'CANCELLED'].includes(r.status)).length,
    };
  }, [result.requests]);

  const visibleRequests = useMemo(() => {
    if (filter === 'CLOSED') {
      return result.requests.filter((r) => ['RETURNED', 'DECLINED', 'CANCELLED'].includes(r.status));
    }
    if (filter !== 'ALL') {
      return result.requests.filter((r) => r.status === filter);
    }
    return result.requests;
  }, [result.requests, filter]);

  function openConfirmation(request, config) {
    setPendingAction({ request, ...config });
  }

  async function executePendingAction() {
    if (!pendingAction) return;
    const { request, handler } = pendingAction;

    setActionError('');
    setBusyId(request.id);

    try {
      await handler(request.id);
      setPendingAction(null);
      setReload((n) => n + 1);
    } catch (err) {
      setPendingAction(null);
      setActionError(err.message || 'Could not update request status.');
    } finally {
      setBusyId(null);
    }
  }

  function renderActions(request) {
    const isBusy = busyId === request.id;

    if (request.status === 'PENDING') {
      return (
        <>
          <button
            type="button"
            className="sc-btn sc-btn--primary sc-btn--sm"
            disabled={isBusy}
            onClick={() =>
              openConfirmation(request, {
                handler: approveRequest,
                tone: 'primary',
                title: `Approve request from ${request.borrower?.name}?`,
                description: `This reserves “${request.item?.title}” for the requested dates. Overlapping dates with another approved or active borrow will automatically be blocked.`,
                confirmLabel: 'Approve request',
              })
            }
          >
            <Check />
            <span>Approve</span>
          </button>

          <button
            type="button"
            className="sc-btn sc-btn--danger sc-btn--sm"
            disabled={isBusy}
            onClick={() =>
              openConfirmation(request, {
                handler: declineRequest,
                tone: 'danger',
                title: `Decline request from ${request.borrower?.name}?`,
                description: `The borrower will see that their request for “${request.item?.title}” was declined. This action cannot be undone.`,
                confirmLabel: 'Decline request',
              })
            }
          >
            <X />
            <span>Decline</span>
          </button>
        </>
      );
    }

    if (request.status === 'APPROVED') {
      return (
        <button
          type="button"
          className="sc-btn sc-btn--primary sc-btn--sm"
          disabled={isBusy}
          onClick={() =>
            openConfirmation(request, {
              handler: collectRequest,
              tone: 'primary',
              title: 'Mark item as collected?',
              description: `Confirm that ${request.borrower?.name} has picked up “${request.item?.title}”. The borrow status will move to Active.`,
              confirmLabel: 'Mark as collected',
            })
          }
        >
          <PackageCheck />
          <span>Mark as collected</span>
        </button>
      );
    }

    if (request.status === 'ACTIVE') {
      return (
        <button
          type="button"
          className="sc-btn sc-btn--primary sc-btn--sm"
          disabled={isBusy}
          onClick={() =>
            openConfirmation(request, {
              handler: returnRequest,
              tone: 'primary',
              title: 'Mark item as returned?',
              description: `Confirm that “${request.item?.title}” has been safely returned by ${request.borrower?.name}. This completes the borrowing cycle.`,
              confirmLabel: 'Mark as returned',
            })
          }
        >
          <RotateCcw />
          <span>Mark as returned</span>
        </button>
      );
    }

    return null;
  }

  return (
    <PageEntrance>
      <section aria-labelledby="incoming-title">
        <div className="sc-page-head">
          <div>
            <div className="sc-page-head__eyebrow">
              <Inbox size={14} aria-hidden="true" />
              <span>Owner Queue</span>
            </div>
            <h1 id="incoming-title" className="sc-page-head__title">
              Incoming Requests
            </h1>
            <p className="sc-page-head__subtitle">
              Review borrowing requests for your items, approve non-overlapping dates, and record handoffs and returns.
            </p>
          </div>

          <div className="sc-page-head__actions">
            <Link className="sc-btn sc-btn--secondary" to="/my-items">
              <Package />
              <span>My Items</span>
            </Link>
          </div>
        </div>

        {/* Summary KPI Strip */}
        {!loading && !result.error && result.requests.length > 0 && (
          <div className="sc-stat-strip" aria-label="Incoming request summary">
            <div className="sc-stat-card sc-stat-card--warn">
              <span className="sc-stat-card__label">Needs Review</span>
              <span className="sc-stat-card__value">{counts.PENDING}</span>
            </div>
            <div className="sc-stat-card sc-stat-card--accent">
              <span className="sc-stat-card__label">Approved / Pickup</span>
              <span className="sc-stat-card__value">{counts.APPROVED}</span>
            </div>
            <div className="sc-stat-card">
              <span className="sc-stat-card__label">Currently Borrowed</span>
              <span className="sc-stat-card__value">{counts.ACTIVE}</span>
            </div>
            <div className="sc-stat-card">
              <span className="sc-stat-card__label">Completed / Closed</span>
              <span className="sc-stat-card__value">{counts.CLOSED}</span>
            </div>
          </div>
        )}

        {actionError && (
          <div style={{ marginBottom: 20 }}>
            <Alert variant="error" title="Action could not be completed">
              {actionError}
            </Alert>
          </div>
        )}

        {!loading && !result.error && result.requests.length > 0 && (
          <div className="sc-toolbar-bar">
            <div className="sc-pills" role="group" aria-label="Filter incoming requests">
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
            title="Could not load incoming requests"
            message={result.error}
            onRetry={() => setReload((n) => n + 1)}
          />
        )}

        {!loading && !result.error && result.requests.length === 0 && (
          <EmptyState
            icon={Inbox}
            title="No incoming requests yet"
            description="When community members request to borrow one of your listed items, you’ll be able to review dates and approve them right here."
            actions={
              <Link to="/my-items" className="sc-btn sc-btn--secondary">
                <Package />
                <span>Manage My Items</span>
              </Link>
            }
          />
        )}

        {!loading && !result.error && result.requests.length > 0 && visibleRequests.length === 0 && (
          <EmptyState
            icon={Inbox}
            title="No requests in this view"
            description="Switch filter tabs to see other incoming requests."
            actions={
              <button type="button" className="sc-btn sc-btn--secondary" onClick={() => setFilter('ALL')}>
                Show all requests
              </button>
            }
          />
        )}

        {!loading && !result.error && visibleRequests.length > 0 && (
          <div className="sc-request-list">
            {visibleRequests.map((request) => (
              <RequestCard
                key={request.id}
                request={request}
                perspective="owner"
                actions={renderActions(request)}
              />
            ))}
          </div>
        )}
      </section>

      <ConfirmDialog
        open={Boolean(pendingAction)}
        tone={pendingAction?.tone || 'primary'}
        title={pendingAction?.title || ''}
        description={pendingAction?.description || ''}
        confirmLabel={pendingAction?.confirmLabel || 'Confirm'}
        cancelLabel="Back"
        busy={Boolean(busyId)}
        onConfirm={executePendingAction}
        onCancel={() => setPendingAction(null)}
      />
    </PageEntrance>
  );
}
