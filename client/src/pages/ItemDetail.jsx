import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { fetchItem } from '../api/items.js';
import { categoryLabel, conditionLabel, formatFee } from '../constants/items.js';

export default function ItemDetail() {
  const { id } = useParams();
  const [result, setResult] = useState({ id: null, item: null, error: '' });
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
          <Link className="btn" to={`/items/${item.id}/edit`}>Edit item</Link>
        ) : (
          // Abdur replaces this with the real request button / form.
          <button type="button" className="btn" disabled title="Borrow requests are coming soon">
            Request to borrow
          </button>
        )}
        <p><Link to="/">Back to browse</Link></p>
      </div>
    </article>
  );
}
