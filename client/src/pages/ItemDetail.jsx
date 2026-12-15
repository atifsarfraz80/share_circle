import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Edit3,
  ImageOff,
  Inbox,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { fetchItem } from '../api/items.js';
import { createBorrowRequest } from '../api/requests.js';
import {
  categoryLabel,
  conditionLabel,
  countInclusiveDays,
  formatCalendarDate,
  formatFee,
  formatTimestampDate,
  getTodayPakistan,
} from '../constants/items.js';
import { Alert, Badge } from '../components/ui/Feedback.jsx';
import { ErrorState, ItemDetailSkeleton } from '../components/ui/States.jsx';
import { PageEntrance } from '../components/ui/MotionPrimitives.jsx';

export default function ItemDetail() {
  const { id } = useParams();
  const [retryCount, setRetryCount] = useState(0);
  const [result, setResult] = useState({ key: null, item: null, error: '' });
  const [imgError, setImgError] = useState(false);

  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [message, setMessage] = useState('');
  const [formError, setFormError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadKey = `${id}|${retryCount}`;
  const loading = result.key !== loadKey;

  useEffect(() => {
    let cancelled = false;
    fetchItem(id)
      .then((item) => {
        if (!cancelled) {
          setImgError(false);
          setResult({ key: loadKey, item, error: '' });
        }
      })
      .catch((err) => {
        if (!cancelled) setResult({ key: loadKey, item: null, error: err.message });
      });
    return () => {
      cancelled = true;
    };
  }, [id, loadKey]);

  const today = getTodayPakistan();
  const selectedDays = countInclusiveDays(startDate, endDate);

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError('');
    setSuccess('');

    if (!startDate || !endDate) {
      setFormError('Please select both a start date and an end date.');
      return;
    }

    if (startDate < today) {
      setFormError('Start date cannot be in the past.');
      return;
    }

    if (endDate < startDate) {
      setFormError('End date must be on or after the start date.');
      return;
    }

    if (message.length > 300) {
      setFormError('Message cannot exceed 300 characters.');
      return;
    }

    setSubmitting(true);

    try {
      await createBorrowRequest({
        itemId: Number(id),
        startDate,
        endDate,
        message: message.trim(),
      });

      setSuccess('Your borrowing request has been sent to the owner for review.');
      setStartDate('');
      setEndDate('');
      setMessage('');
    } catch (err) {
      setFormError(err.message || 'Could not submit your request. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <PageEntrance>
        <div className="sc-breadcrumb">
          <Link to="/browse">
            <ArrowLeft aria-hidden="true" />
            <span>Back to Browse</span>
          </Link>
        </div>
        <ItemDetailSkeleton />
      </PageEntrance>
    );
  }

  if (result.error) {
    return (
      <PageEntrance>
        <div className="sc-breadcrumb">
          <Link to="/browse">
            <ArrowLeft aria-hidden="true" />
            <span>Back to Browse</span>
          </Link>
        </div>
        <ErrorState
          title="Item could not be loaded"
          message={result.error}
          onRetry={() => setRetryCount((n) => n + 1)}
          secondaryAction={
            <Link to="/browse" className="sc-btn sc-btn--secondary">
              Return to Browse
            </Link>
          }
        />
      </PageEntrance>
    );
  }

  const { item } = result;
  const showImage = Boolean(item.imageUrl) && !imgError;
  const estimatedTotal =
    item.feeType === 'PAID' && selectedDays > 0 ? item.feePerDay * selectedDays : 0;

  return (
    <PageEntrance>
      <nav className="sc-breadcrumb" aria-label="Breadcrumb">
        <Link to={item.isMine ? '/my-items' : '/browse'}>
          <ArrowLeft aria-hidden="true" />
          <span>{item.isMine ? 'Back to My Items' : 'Back to Browse'}</span>
        </Link>
      </nav>

      <article className="sc-detail-grid">
        {/* Left Column: Photo + Details + Description */}
        <div>
          <div className="sc-detail-media">
            {showImage ? (
              <img
                className="sc-detail-media__img"
                src={item.imageUrl}
                alt={item.title}
                onError={() => setImgError(true)}
              />
            ) : (
              <div className="sc-item-card__placeholder" aria-hidden="true">
                <ImageOff size={36} />
                <span>No photo provided for this listing</span>
              </div>
            )}
          </div>

          <div className="sc-detail-content">
            <div className="sc-detail-facts">
              <div className="sc-detail-fact">
                <span className="sc-detail-fact__label">Category</span>
                <span className="sc-detail-fact__value">{categoryLabel(item.category)}</span>
              </div>
              <div className="sc-detail-fact">
                <span className="sc-detail-fact__label">Condition</span>
                <span className="sc-detail-fact__value">{conditionLabel(item.condition)}</span>
              </div>
              <div className="sc-detail-fact">
                <span className="sc-detail-fact__label">Owner</span>
                <span className="sc-detail-fact__value">
                  {item.isMine ? 'You (Owner)' : item.owner?.name}
                </span>
              </div>
              <div className="sc-detail-fact">
                <span className="sc-detail-fact__label">Listed on</span>
                <span className="sc-detail-fact__value">{formatTimestampDate(item.createdAt)}</span>
              </div>
            </div>

            <div>
              <h2 className="sc-detail-desc__heading">About this item</h2>
              <p className="sc-detail-desc__text">{item.description}</p>
            </div>
          </div>
        </div>

        {/* Right Column: Sticky Title + Request / Owner Action Panel */}
        <aside className="sc-detail-sidebar">
          <div className="sc-detail-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <Badge variant="brand">{categoryLabel(item.category)}</Badge>
              {item.isActive ? (
                <Badge variant="success" dot>
                  Available
                </Badge>
              ) : (
                <Badge variant="neutral">Inactive</Badge>
              )}
              {item.isMine && <Badge variant="accent">Your Listing</Badge>}
            </div>

            <h1 className="sc-detail-title">{item.title}</h1>

            <div
              className={`sc-detail-price${item.feeType === 'FREE' ? ' sc-detail-price--free' : ''}`}
            >
              {formatFee(item)}
            </div>
          </div>

          {item.isMine ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <Alert variant="info">
                You own this listing. You can update its details or manage incoming borrow requests from neighbors.
              </Alert>
              <Link to={`/items/${item.id}/edit`} className="sc-btn sc-btn--brand sc-btn--full">
                <Edit3 />
                <span>Edit listing</span>
              </Link>
              <Link to="/requests/incoming" className="sc-btn sc-btn--secondary sc-btn--full">
                <Inbox />
                <span>View Incoming Requests</span>
              </Link>
            </div>
          ) : item.isActive ? (
            <form className="sc-request-form" onSubmit={handleSubmit} noValidate>
              <div>
                <h2 className="sc-request-form__heading">Request to borrow</h2>
                <p style={{ fontSize: '0.84rem', color: 'var(--sc-text-secondary)', marginTop: 4 }}>
                  Pick your dates (Pakistan time). {item.owner?.name} will review and confirm availability.
                </p>
              </div>

              {formError && <Alert variant="error">{formError}</Alert>}

              {success && (
                <Alert
                  variant="success"
                  title="Request submitted"
                  action={
                    <Link to="/requests/mine" className="sc-btn sc-btn--primary sc-btn--sm">
                      <CheckCircle2 />
                      <span>Track in My Requests</span>
                    </Link>
                  }
                >
                  {success}
                </Alert>
              )}

              <div className="sc-date-row">
                <div className="sc-field">
                  <label className="sc-field__label" htmlFor="borrow-start">
                    Start date
                  </label>
                  <input
                    id="borrow-start"
                    type="date"
                    className="sc-input"
                    min={today}
                    value={startDate}
                    onChange={(event) => {
                      const nextStart = event.target.value;
                      setStartDate(nextStart);
                      if (endDate && endDate < nextStart) {
                        setEndDate(nextStart);
                      }
                    }}
                    required
                  />
                </div>

                <div className="sc-field">
                  <label className="sc-field__label" htmlFor="borrow-end">
                    End date
                  </label>
                  <input
                    id="borrow-end"
                    type="date"
                    className="sc-input"
                    min={startDate || today}
                    value={endDate}
                    onChange={(event) => setEndDate(event.target.value)}
                    required
                  />
                </div>
              </div>

              {selectedDays > 0 && (
                <div className="sc-cost-summary">
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <Calendar size={16} aria-hidden="true" />
                    <span>
                      {selectedDays} {selectedDays === 1 ? 'day' : 'days'} (inclusive)
                    </span>
                  </span>
                  <strong>
                    {item.feeType === 'PAID' ? `Rs ${estimatedTotal} est.` : 'Free'}
                  </strong>
                </div>
              )}

              <div className="sc-field">
                <div className="sc-field__label-row">
                  <label className="sc-field__label" htmlFor="borrow-message">
                    Note for {item.owner?.name || 'owner'}
                  </label>
                  <span
                    className={`sc-field__counter${message.length > 260 ? ' sc-field__counter--warn' : ''}`}
                  >
                    {message.length}/300
                  </span>
                </div>
                <textarea
                  id="borrow-message"
                  className="sc-textarea"
                  style={{ minHeight: 88 }}
                  rows={3}
                  maxLength={300}
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  placeholder="Optional: mention what you need it for or preferred pickup timing..."
                />
              </div>

              <button
                type="submit"
                className="sc-btn sc-btn--brand sc-btn--lg sc-btn--full"
                disabled={submitting}
              >
                {submitting ? (
                  <>
                    <span className="sc-spinner" aria-hidden="true" />
                    <span>Sending request...</span>
                  </>
                ) : (
                  <>
                    <Send />
                    <span>Submit Borrow Request</span>
                  </>
                )}
              </button>

              <p
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  fontSize: '0.78rem',
                  color: 'var(--sc-text-muted)',
                }}
              >
                <ShieldCheck size={15} aria-hidden="true" />
                <span>You can cancel a request anytime while it is Pending or Approved.</span>
              </p>
            </form>
          ) : (
            <Alert variant="warning" title="Currently unavailable">
              This listing has been deactivated by its owner and cannot accept new borrow requests.
            </Alert>
          )}
        </aside>
      </article>
    </PageEntrance>
  );
}
