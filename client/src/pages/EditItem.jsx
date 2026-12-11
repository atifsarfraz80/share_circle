import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import ItemForm from '../components/ItemForm.jsx';
import { fetchItem, updateItem } from '../api/items.js';

export default function EditItem() {
  const { id } = useParams();
  const navigate = useNavigate();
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

  async function handleSubmit(payload) {
    await updateItem(id, payload);
    navigate(`/items/${id}`);
  }

  if (loading) return <p className="status">Loading item...</p>;
  if (result.error) return <p className="status status--error">{result.error}</p>;
  if (!result.item.isMine) {
    return (
      <>
        <p className="status status--error">You can only edit your own items.</p>
        <Link to={`/items/${id}`}>Back to item</Link>
      </>
    );
  }

  return (
    <section>
      <h1>Edit item</h1>
      <ItemForm initial={result.item} submitLabel="Save changes" onSubmit={handleSubmit} />
    </section>
  );
}
