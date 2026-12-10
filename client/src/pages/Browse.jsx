import { useEffect, useState } from 'react';
import ItemCard from '../components/ItemCard.jsx';
import { CATEGORIES } from '../constants/items.js';
import { fetchItems } from '../api/items.js';

export default function Browse() {
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [category, setCategory] = useState('');
  const [result, setResult] = useState({ key: null, items: [], error: '' });

  // Wait until the user stops typing before calling the API.
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(timer);
  }, [search]);

  // The result remembers which query it answers, so "loading" is simply
  // "the stored result is for an older query".
  const key = `${debouncedSearch}|${category}`;
  const loading = result.key !== key;

  useEffect(() => {
    let cancelled = false;
    fetchItems({ search: debouncedSearch, category })
      .then((items) => {
        if (!cancelled) setResult({ key, items, error: '' });
      })
      .catch((err) => {
        if (!cancelled) setResult({ key, items: [], error: err.message });
      });
    return () => {
      cancelled = true;
    };
  }, [key, debouncedSearch, category]);

  const filtering = debouncedSearch || category;

  return (
    <section>
      <h1>Browse items</h1>

      <div className="filters">
        <input
          type="search"
          placeholder="Search by title or description"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Search items"
        />
        <select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Category">
          <option value="">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c.value} value={c.value}>{c.label}</option>
          ))}
        </select>
      </div>

      {loading && <p className="status">Loading items...</p>}
      {!loading && result.error && <p className="status status--error">{result.error}</p>}
      {!loading && !result.error && result.items.length === 0 && (
        <p className="status">
          {filtering ? 'No items match your search.' : 'No items have been shared in your community yet.'}
        </p>
      )}
      {!loading && !result.error && result.items.length > 0 && (
        <div className="item-grid">
          {result.items.map((item) => (
            <ItemCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </section>
  );
}
