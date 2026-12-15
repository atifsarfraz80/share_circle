import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, PackagePlus } from 'lucide-react';
import ItemForm from '../components/ItemForm.jsx';
import { createItem } from '../api/items.js';
import { PageEntrance } from '../components/ui/MotionPrimitives.jsx';

export default function AddItem() {
  const navigate = useNavigate();

  async function handleSubmit(payload) {
    const item = await createItem(payload);
    navigate(`/items/${item.id}`);
  }

  return (
    <PageEntrance>
      <nav className="sc-breadcrumb" aria-label="Breadcrumb">
        <Link to="/my-items">
          <ArrowLeft aria-hidden="true" />
          <span>Back to My Items</span>
        </Link>
      </nav>

      <div className="sc-page-head">
        <div>
          <div className="sc-page-head__eyebrow">
            <PackagePlus size={14} aria-hidden="true" />
            <span>Share with your community</span>
          </div>
          <h1 className="sc-page-head__title">Add a new item</h1>
          <p className="sc-page-head__subtitle">
            List something useful from your shelf so neighbors in your community can request to borrow it.
          </p>
        </div>
      </div>

      <ItemForm submitLabel="Publish Listing" cancelTo="/my-items" onSubmit={handleSubmit} />
    </PageEntrance>
  );
}
