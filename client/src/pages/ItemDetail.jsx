
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { fetchItem } from '../api/items.js';
import { createBorrowRequest } from '../api/requests.js';
import { categoryLabel, conditionLabel, formatFee } from '../constants/items.js';
import './Requests.css';

export default function ItemDetail() {
  const { id } = useParams();
  const [result, setResult] = useState({ id: null, item: null, error: '' });
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [message, setMessage] = useState('');
  const [formError, setFormError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loading = result.id !== id;

  useEffect(() => {
    let cancelled = false;
    fetchItem(id)
      .then((item) => {
        if (!cancelled) setResult({ id, item, error: '' });
      })
      .catch((err) => {
        if (!cancelled) setResult({ id, item: null, error: err.message });
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError('');
    setSuccess('');

    if (!startDate || !endDate) {
      setFormError('Please select both start and end dates.');
      return;
    }

    if (endDate < startDate) {
      setFormError('End date cannot be before the start date.');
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
        message: message.trim()
      });

      setSuccess('Your borrowing request has been submitted successfully.');
      setStartDate('');
      setEndDate('');
      setMessage('');
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <p className="status">Loading item...</p>;

  if (result.error) {
    return (
      <>
        <p className="status status--error">{result.error}</p>
        <Link to="/">Back to browse</Link>
      </>
    );
  }

  const { item } = result;

  // Current date according to Pakistan time.
  const today = new Date().toLocaleDateString('en-CA', {
    timeZone: 'Asia/Karachi'
  });

  return (
    <article className="item-detail">
      {item.imageUrl ? (
        <img className="item-detail__image" src={item.imageUrl} alt={item.title} />
      ) : (
        <div className="item-detail__image item-card__image--empty">No photo</div>
      )}

      <div className="item-detail__info">
        <h1>{item.title}</h1>
        {!item.isActive && <span className="badge">Inactive</span>}
        <p className="item-card__fee">{formatFee(item)}</p>

        <dl className="item-detail__facts">
          <dt>Category</dt>
          <dd>{categoryLabel(item.category)}</dd>
          <dt>Condition</dt>
          <dd>{conditionLabel(item.condition)}</dd>
          <dt>Owner</dt>
          <dd>{item.isMine ? 'You' : item.owner.name}</dd>
          <dt>Listed</dt>
          <dd>{new Date(item.createdAt).toLocaleDateString()}</dd>
        </dl>

        <p className="item-detail__description">{item.description}</p>

        {item.isMine ? (
          <Link className="btn" to={`/items/${item.id}/edit`}>
            Edit item
          </Link>
        ) : item.isActive ? (
          <form className="item-form" onSubmit={handleSubmit}>
            <h2>Request to Borrow</h2>

            <label className="form-field">
              <span>Start date</span>
              <input
                type="date"
                min={today}
                value={startDate}
                onChange={(event) => setStartDate(event.target.value)}
                required
              />
            </label>

            <label className="form-field">
              <span>End date</span>
              <input
                type="date"
                min={startDate || today}
                value={endDate}
                onChange={(event) => setEndDate(event.target.value)}
                required
              />
            </label>

            <label className="form-field">
              <span>Message (optional)</span>
              <textarea
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                maxLength={300}
                rows={3}
                placeholder="Tell the owner why you need this item..."
              />
              <small>{message.length}/300 characters</small>
            </label>

            {formError && (
              <p className="status status--error">{formError}</p>
            )}

            {success && (
              <p className="status">{success}</p>
            )}

            <button className="btn" type="submit" disabled={submitting}>
              {submitting ? 'Submitting...' : 'Submit Request'}
            </button>

            {success && (
              <Link to="/requests/mine">View My Requests</Link>
            )}
          </form>
        ) : (
          <p className="status">This item is currently unavailable for borrowing.</p>
        )}

        <p><Link to="/">Back to browse</Link></p>
      </div>
    </article>
  );
}
