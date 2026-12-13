import { useNavigate } from 'react-router-dom';
import ItemForm from '../components/ItemForm.jsx';
import { createItem } from '../api/items.js';

export default function AddItem() {
  const navigate = useNavigate();

  async function handleSubmit(payload) {
    const item = await createItem(payload);
    navigate(`/items/${item.id}`);
  }

  return (
    <section>
      <h1>Add an item</h1>
      <ItemForm submitLabel="Add item" onSubmit={handleSubmit} />
    </section>
  );
}
