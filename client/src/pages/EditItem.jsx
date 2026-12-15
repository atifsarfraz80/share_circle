import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Edit3 } from 'lucide-react';
import ItemForm from '../components/ItemForm.jsx';
import { fetchItem, updateItem } from '../api/items.js';
import { ErrorState, ItemDetailSkeleton } from '../components/ui/States.jsx';
import { PageEntrance } from '../components/ui/MotionPrimitives.jsx';

export default function EditItem() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [retryCount, setRetryCount] = useState(0);
  const [result, setResult] = useState({ key: null, item: null, error: '' });

  const loadKey = `${id}|${retryCount}`;
  const loading = result.key !== loadKey;

  useEffect(() => {
    let cancelled = false;
    fetchItem(id)
      .then((item) => {
        if (!cancelled) setResult({ key: loadKey, item, error: '' });
      })
      .catch((err) => {
        if (!cancelled) setResult({ key: loadKey, item: null, error: err.message });
      });
    return () => {
      cancelled = true;
    };
  }, [id, loadKey]);

  async function handleSubmit(payload) {
    await updateItem(id, payload);
    navigate(`/items/${id}`);
  }

  if (loading) {
    return (
      <PageEntrance>
        <div className="sc-breadcrumb">
          <Link to="/my-items">
            <ArrowLeft aria-hidden="true" />
            <span>Back to My Items</span>
          </Link>
        </div>
        <ItemDetailSkeleton />
      </PageEntrance>
    );
  }

  if (result.error) {
    return (
      <PageEntrance>
        <ErrorState
          title="Could not load item for editing"
          message={result.error}
          onRetry={() => setRetryCount((n) => n + 1)}
          secondaryAction={
            <Link to="/my-items" className="sc-btn sc-btn--secondary">
              Back to My Items
            </Link>
          }
        />
      </PageEntrance>
    );
  }

  if (!result.item?.isMine) {
    return (
      <PageEntrance>
        <ErrorState
          title="Permission required"
          message="You can only edit listings that belong to your account."
          secondaryAction={
            <Link to={`/items/${id}`} className="sc-btn sc-btn--primary">
              Return to Item Details
            </Link>
          }
        />
      </PageEntrance>
    );
  }

  return (
    <PageEntrance>
      <nav className="sc-breadcrumb" aria-label="Breadcrumb">
        <Link to={`/items/${id}`}>
          <ArrowLeft aria-hidden="true" />
          <span>Back to {result.item.title}</span>
        </Link>
      </nav>

      <div className="sc-page-head">
        <div>
          <div className="sc-page-head__eyebrow">
            <Edit3 size={14} aria-hidden="true" />
            <span>Manage Listing</span>
          </div>
          <h1 className="sc-page-head__title">Edit item</h1>
          <p className="sc-page-head__subtitle">
            Update details, condition, sharing terms, or photo link for “{result.item.title}”.
          </p>
        </div>
      </div>

      <ItemForm
        initial={result.item}
        submitLabel="Save Changes"
        cancelTo={`/items/${id}`}
        onSubmit={handleSubmit}
      />
    </PageEntrance>
  );
}
