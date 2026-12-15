import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ImageOff } from 'lucide-react';
import {
  REQUEST_STATUS_META,
  countInclusiveDays,
  formatCalendarDate,
  formatTimestampDate,
} from '../constants/items.js';
import { Alert, RequestStatusBadge } from './ui/Feedback.jsx';

const LIFECYCLE_STEPS = [
  { key: 'PENDING', label: 'Requested' },
  { key: 'APPROVED', label: 'Approved' },
  { key: 'ACTIVE', label: 'Collected' },
  { key: 'RETURNED', label: 'Returned' },
];

const STEP_INDEX = {
  PENDING: 0,
  APPROVED: 1,
  ACTIVE: 2,
  RETURNED: 3,
};

export default function RequestCard({ request, perspective = 'borrower', actions = null }) {
  const [imgError, setImgError] = useState(false);
  const meta = REQUEST_STATUS_META[request.status] || {};
  const hint = perspective === 'owner' ? meta.ownerHint : meta.borrowerHint;
  const days = countInclusiveDays(request.startDate, request.endDate);
  const stepIdx = STEP_INDEX[request.status];
  const showStepper = stepIdx !== undefined;
  const showThumb = Boolean(request.item?.imageUrl) && !imgError;

  return (
    <article className={`sc-request-card${request.isOverdue ? ' sc-request-card--overdue' : ''}`}>
      <div className="sc-request-card__top">
        <div className="sc-request-card__item">
          {showThumb ? (
            <img
              src={request.item.imageUrl}
              alt={request.item.title}
              className="sc-request-card__thumb"
              loading="lazy"
              onError={() => setImgError(true)}
            />
          ) : (
            <div className="sc-request-card__thumb sc-request-card__thumb--empty" aria-hidden="true">
              <ImageOff size={18} />
            </div>
          )}

          <div>
            <h2 className="sc-request-card__title">
              <Link to={`/items/${request.item.id}`}>{request.item.title}</Link>
            </h2>
            <p className="sc-request-card__sub">
              Requested on {formatTimestampDate(request.createdAt)}
            </p>
          </div>
        </div>

        <RequestStatusBadge status={request.status} isOverdue={request.isOverdue} />
      </div>

      {request.isOverdue && (
        <Alert variant="error">
          {perspective === 'owner'
            ? 'This active borrow has passed its scheduled return date. Coordinate with the borrower and mark it returned once received.'
            : 'This active borrow has passed its scheduled return date. Please return the item to the owner as soon as possible.'}
        </Alert>
      )}

      <div className="sc-request-meta">
        <div className="sc-request-meta__item">
          <span className="sc-request-meta__label">
            {perspective === 'owner' ? 'Borrower' : 'Item Owner'}
          </span>
          <span className="sc-request-meta__value">
            {perspective === 'owner' ? request.borrower?.name : request.owner?.name}
          </span>
        </div>

        <div className="sc-request-meta__item">
          <span className="sc-request-meta__label">Borrowing Period</span>
          <span className="sc-request-meta__value">
            {formatCalendarDate(request.startDate)} – {formatCalendarDate(request.endDate)}
            {days > 0 ? ` (${days} ${days === 1 ? 'day' : 'days'})` : ''}
          </span>
        </div>

        {request.collectedAt && (
          <div className="sc-request-meta__item">
            <span className="sc-request-meta__label">Collected</span>
            <span className="sc-request-meta__value">{formatTimestampDate(request.collectedAt)}</span>
          </div>
        )}

        {request.returnedAt && (
          <div className="sc-request-meta__item">
            <span className="sc-request-meta__label">Returned</span>
            <span className="sc-request-meta__value">{formatTimestampDate(request.returnedAt)}</span>
          </div>
        )}
      </div>

      {request.message && (
        <div className="sc-request-message">
          <span className="sc-request-message__label">
            {perspective === 'owner' ? 'Note from borrower' : 'Your note'}
          </span>
          <span>{request.message}</span>
        </div>
      )}

      {showStepper && (
        <div className="sc-lifecycle" aria-label="Request progress">
          {LIFECYCLE_STEPS.map((step, index) => {
            const isDone = index < stepIdx || request.status === 'RETURNED';
            const isCurrent = index === stepIdx && request.status !== 'RETURNED';
            return (
              <div
                key={step.key}
                className={`sc-lifecycle__step${
                  isDone ? ' sc-lifecycle__step--done' : isCurrent ? ' sc-lifecycle__step--current' : ''
                }`}
              >
                <span className="sc-lifecycle__dot" aria-hidden="true" />
                <span>{step.label}</span>
              </div>
            );
          })}
        </div>
      )}

      <div className="sc-request-card__footer">
        <span className="sc-request-card__hint">{hint}</span>
        {actions && <div className="sc-request-card__actions">{actions}</div>}
      </div>
    </article>
  );
}
