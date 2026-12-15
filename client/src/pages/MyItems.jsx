import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArchiveX,
  Edit3,
  Inbox,
  Package,
  PackagePlus,
  Plus,
} from 'lucide-react';
import ItemCard from '../components/ItemCard.jsx';
import { deleteItem, fetchMyItems } from '../api/items.js';
import { Alert } from '../components/ui/Feedback.jsx';
import { EmptyState, ErrorState, ItemGridSkeleton } from '../components/ui/States.jsx';
import ConfirmDialog from '../components/ui/ConfirmDialog.jsx';
import { PageEntrance } from '../components/ui/MotionPrimitives.jsx';

export default function MyItems() {
  const [reload, setReload] = useState(0);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [result, setResult] = useState({ reload: null, items: [], error: '' });
  const [actionError, setActionError] = useState('');
  const [pendingItem, setPendingItem] = useState(null);
  const [busy, setBusy] = useState(false);

  const loading = result.reload !== reload;

  useEffect(() => {
    let cancelled = false;
    fetchMyItems()
      .then((items) => {
        if (!cancelled) setResult({ reload, items: items || [], error: '' });
      })
      .catch((err) => {
        if (!cancelled) setResult({ reload, items: [], error: err.message });
      });
    return () => {
      cancelled = true;
    };
  }, [reload]);

  const counts = useMemo(() => {
    const active = result.items.filter((i) => i.isActive).length;
    const inactive = result.items.length - active;
    return { total: result.items.length, active, inactive };
  }, [result.items]);

  const visibleItems = useMemo(() => {
    if (statusFilter === 'ACTIVE') return result.items.filter((i) => i.isActive);
    if (statusFilter === 'INACTIVE') return result.items.filter((i) => !i.isActive);
    return result.items;
  }, [result.items, statusFilter]);

  async function confirmDeactivate() {
    if (!pendingItem) return;
    setActionError('');
    setBusy(true);
    try {
      await deleteItem(pendingItem.id);
      setPendingItem(null);
      setReload((n) => n + 1);
    } catch (err) {
      setPendingItem(null);
      setActionError(err.message || 'Could not deactivate this item.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <PageEntrance>
      <section aria-labelledby="my-items-title">
        <div className="sc-page-head">
          <div>
            <div className="sc-page-head__eyebrow">
              <Package size={14} aria-hidden="true" />
              <span>Your Shared Shelf</span>
            </div>
            <h1 id="my-items-title" className="sc-page-head__title">
              My Items
            </h1>
            <p className="sc-page-head__subtitle">
              Manage the items you have listed for your community. Edit details anytime or deactivate items you are no longer lending.
            </p>
          </div>

          <div className="sc-page-head__actions">
            <Link to="/requests/incoming" className="sc-btn sc-btn--secondary">
              <Inbox />
              <span>Incoming Requests</span>
            </Link>
            <Link to="/items/new" className="sc-btn sc-btn--brand">
              <Plus />
              <span>Add Item</span>
            </Link>
          </div>
        </div>

        {/* Summary KPI Strip */}
        {!loading && !result.error && result.items.length > 0 && (
          <div className="sc-stat-strip" aria-label="Listing summary">
            <div className="sc-stat-card">
              <span className="sc-stat-card__label">Total Listings</span>
              <span className="sc-stat-card__value">{counts.total}</span>
            </div>
            <div className="sc-stat-card sc-stat-card--accent">
              <span className="sc-stat-card__label">Active in Community</span>
              <span className="sc-stat-card__value">{counts.active}</span>
            </div>
            <div className="sc-stat-card">
              <span className="sc-stat-card__label">Inactive</span>
              <span className="sc-stat-card__value">{counts.inactive}</span>
            </div>
          </div>
        )}

        {/* Action Error Banner (e.g., 409 Item has open requests) */}
        {actionError && (
          <div style={{ marginBottom: 20 }}>
            <Alert
              variant="error"
              title="Cannot deactivate item"
              action={
                actionError.toLowerCase().includes('open request') ? (
                  <Link to="/requests/incoming" className="sc-btn sc-btn--secondary sc-btn--sm">
                    <Inbox />
                    <span>Review Incoming Requests</span>
                  </Link>
                ) : null
              }
            >
              {actionError}
            </Alert>
          </div>
        )}

        {/* Filter Pills */}
        {!loading && !result.error && result.items.length > 0 && (
          <div className="sc-toolbar-bar">
            <div className="sc-pills" role="group" aria-label="Filter your listings">
              <button
                type="button"
                className={`sc-pill${statusFilter === 'ALL' ? ' sc-pill--active' : ''}`}
                onClick={() => setStatusFilter('ALL')}
              >
                <span>All</span>
                <span className="sc-pill__count">{counts.total}</span>
              </button>
              <button
                type="button"
                className={`sc-pill${statusFilter === 'ACTIVE' ? ' sc-pill--active' : ''}`}
                onClick={() => setStatusFilter('ACTIVE')}
              >
                <span>Active</span>
                <span className="sc-pill__count">{counts.active}</span>
              </button>
              <button
                type="button"
                className={`sc-pill${statusFilter === 'INACTIVE' ? ' sc-pill--active' : ''}`}
                onClick={() => setStatusFilter('INACTIVE')}
              >
                <span>Inactive</span>
                <span className="sc-pill__count">{counts.inactive}</span>
              </button>
            </div>
          </div>
        )}

        {loading && <ItemGridSkeleton count={3} />}

        {!loading && result.error && (
          <ErrorState
            title="Could not load your listings"
            message={result.error}
            onRetry={() => setReload((n) => n + 1)}
          />
        )}

        {!loading && !result.error && result.items.length === 0 && (
          <EmptyState
            icon={PackagePlus}
            title="You haven’t listed any items yet"
            description="Share tools, textbooks, electronics, or household essentials you aren’t using every day. You stay in control of every request."
            actions={
              <Link to="/items/new" className="sc-btn sc-btn--brand">
                <Plus />
                <span>Add your first item</span>
              </Link>
            }
          />
        )}

        {!loading && !result.error && result.items.length > 0 && visibleItems.length === 0 && (
          <EmptyState
            icon={Package}
            title={`No ${statusFilter.toLowerCase()} listings`}
            description="Switch filters to see the rest of your items."
            actions={
              <button
                type="button"
                className="sc-btn sc-btn--secondary"
                onClick={() => setStatusFilter('ALL')}
              >
                Show all listings
              </button>
            }
          />
        )}

        {!loading && !result.error && visibleItems.length > 0 && (
          <div className="sc-item-grid">
            {visibleItems.map((item) => (
              <ItemCard key={item.id} item={item} showOwner={false}>
                <Link className="sc-btn sc-btn--secondary sc-btn--sm" to={`/items/${item.id}/edit`}>
                  <Edit3 />
                  <span>Edit</span>
                </Link>
                {item.isActive && (
                  <button
                    type="button"
                    className="sc-btn sc-btn--danger sc-btn--sm"
                    onClick={() => setPendingItem(item)}
                  >
                    <ArchiveX />
                    <span>Deactivate</span>
                  </button>
                )}
              </ItemCard>
            ))}
          </div>
        )}
      </section>

      <ConfirmDialog
        open={Boolean(pendingItem)}
        tone="danger"
        title={`Deactivate “${pendingItem?.title ?? ''}”?`}
        description="Other members will no longer see this item in Browse or be able to request it. If any pending, approved, or active requests exist, deactivation will be blocked until they are resolved."
        confirmLabel="Deactivate listing"
        cancelLabel="Keep active"
        busy={busy}
        onConfirm={confirmDeactivate}
        onCancel={() => setPendingItem(null)}
      />
    </PageEntrance>
  );
}
