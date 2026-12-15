import { AlertCircle, Inbox, RefreshCw } from 'lucide-react';

export function EmptyState({
  icon: Icon = Inbox,
  title,
  description,
  actions = null,
  variant = 'default',
}) {
  return (
    <div className="sc-empty">
      <div className={`sc-empty__icon${variant === 'error' ? ' sc-empty__icon--error' : ''}`} aria-hidden="true">
        <Icon />
      </div>
      <h2 className="sc-empty__title">{title}</h2>
      {description && <p className="sc-empty__desc">{description}</p>}
      {actions && <div className="sc-empty__actions">{actions}</div>}
    </div>
  );
}

export function ErrorState({
  title = 'Unable to load content',
  message,
  onRetry = null,
  secondaryAction = null,
}) {
  return (
    <EmptyState
      icon={AlertCircle}
      variant="error"
      title={title}
      description={message || 'We could not complete this request. Please check your connection and try again.'}
      actions={
        <>
          {onRetry && (
            <button type="button" className="sc-btn sc-btn--primary" onClick={onRetry}>
              <RefreshCw />
              <span>Try again</span>
            </button>
          )}
          {secondaryAction}
        </>
      }
    />
  );
}

export function ItemGridSkeleton({ count = 6 }) {
  return (
    <div className="sc-skeleton-grid" aria-busy="true" aria-label="Loading items">
      {Array.from({ length: count }).map((_, index) => (
        <div className="sc-skeleton-card" key={index}>
          <div className="sc-skeleton sc-skeleton-card__media" />
          <div className="sc-skeleton-card__body">
            <div className="sc-skeleton" style={{ height: 20, width: '75%' }} />
            <div className="sc-skeleton" style={{ height: 14, width: '52%' }} />
            <div className="sc-skeleton" style={{ height: 18, width: '36%', marginTop: 8 }} />
          </div>
        </div>
      ))}
    </div>
  );
}

export function RequestListSkeleton({ count = 3 }) {
  return (
    <div className="sc-skeleton-list" aria-busy="true" aria-label="Loading requests">
      {Array.from({ length: count }).map((_, index) => (
        <div className="sc-skeleton-row" key={index}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16 }}>
            <div className="sc-skeleton" style={{ height: 22, width: '42%' }} />
            <div className="sc-skeleton" style={{ height: 24, width: 88, borderRadius: 999 }} />
          </div>
          <div className="sc-skeleton" style={{ height: 14, width: '65%' }} />
          <div className="sc-skeleton" style={{ height: 14, width: '45%' }} />
        </div>
      ))}
    </div>
  );
}

export function ItemDetailSkeleton() {
  return (
    <div className="sc-detail-grid" aria-busy="true" aria-label="Loading item details">
      <div className="sc-skeleton" style={{ aspectRatio: '4 / 3', borderRadius: 16 }} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div className="sc-skeleton" style={{ height: 24, width: 120, borderRadius: 999 }} />
        <div className="sc-skeleton" style={{ height: 34, width: '78%' }} />
        <div className="sc-skeleton" style={{ height: 26, width: '34%' }} />
        <div className="sc-skeleton" style={{ height: 90, width: '100%', borderRadius: 12 }} />
        <div className="sc-skeleton" style={{ height: 180, width: '100%', borderRadius: 16 }} />
      </div>
    </div>
  );
}
