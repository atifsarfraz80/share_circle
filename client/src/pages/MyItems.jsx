import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import ItemCard from '../components/ItemCard.jsx';
import { deleteItem, fetchMyItems } from '../api/items.js';

export default function MyItems() {
  const [reload, setReload] = useState(0);
  const [result, setResult] = useState({ reload: null, items: [], error: '' });
  const [actionError, setActionError] = useState('');
  const loading = result.reload !== reload;

  useEffect(() => {
    let cancelled = false;
    fetchMyItems()
      .then((items) => {
        if (!cancelled) setResult({ reload, items, error: '' });
      })
      .catch((err) => {
        if (!cancelled) setResult({ reload, items: [], error: err.message });
      });
    return () => {
      cancelled = true;
    };
  }, [reload]);

  async function handleDeactivate(item) {
    if (!window.confirm(`Deactivate "${item.title}"? Others will no longer see it.`)) return;
    setActionError('');
    try {
      await deleteItem(item.id);
      setReload((n) => n + 1);
    } catch (err) {
      // e.g. 409 "Item has open requests"
      setActionError(err.message);
    }
  }

  return (
    <section>
      <div className="page-head">
        <h1>My items</h1>
        <Link className="btn" to="/items/new">Add item</Link>
      </div>

      {actionError && <p className="status status--error">{actionError}</p>}
      {loading && <p className="status">Loading your items...</p>}
      {!loading && result.error && <p className="status status--error">{result.error}</p>}
      {!loading && !result.error && result.items.length === 0 && (
        <p className="status">You have not listed anything yet. <Link to="/items/new">Add your first item</Link>.</p>
      )}
      {!loading && !result.error && result.items.length > 0 && (
        <div className="item-grid">
          {result.items.map((item) => (
            <ItemCard key={item.id} item={item}>
              <Link className="btn btn--ghost" to={`/items/${item.id}/edit`}>Edit</Link>
              {item.isActive && (
                <button type="button" className="btn btn--danger" onClick={() => handleDeactivate(item)}>
                  Deactivate
                </button>
              )}
            </ItemCard>
          ))}
        </div>
      )}
    </section>
  );
}
