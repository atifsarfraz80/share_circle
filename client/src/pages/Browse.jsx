import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Compass,
  PackageOpen,
  Plus,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { fetchItems } from '../api/items.js';
import { useAuth } from '../context/useAuth.js';
import { CATEGORIES } from '../constants/items.js';
import ItemCard from '../components/ItemCard.jsx';
import { Badge } from '../components/ui/Feedback.jsx';
import { EmptyState, ErrorState, ItemGridSkeleton } from '../components/ui/States.jsx';
import { PageEntrance } from '../components/ui/MotionPrimitives.jsx';

export default function Browse() {
  const { user } = useAuth();
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [category, setCategory] = useState('');
  const [feeFilter, setFeeFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState('NEWEST');
  const [retryCount, setRetryCount] = useState(0);
  const [result, setResult] = useState({ key: null, items: [], error: '' });

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(timer);
  }, [search]);

  const key = `${debouncedSearch}|${category}|${retryCount}`;
  const loading = result.key !== key;

  useEffect(() => {
    let cancelled = false;
    fetchItems({ search: debouncedSearch, category })
      .then((items) => {
        if (!cancelled) setResult({ key, items: items || [], error: '' });
      })
      .catch((err) => {
        if (!cancelled) setResult({ key, items: [], error: err.message });
      });
    return () => {
      cancelled = true;
    };
  }, [key, debouncedSearch, category]);

  const filteredItems = useMemo(() => {
    let list = result.items;

    if (feeFilter === 'FREE') {
      list = list.filter((item) => item.feeType === 'FREE');
    } else if (feeFilter === 'PAID') {
      list = list.filter((item) => item.feeType === 'PAID');
    }

    if (sortBy === 'FREE_FIRST') {
      list = [...list].sort((a, b) => (a.feeType === b.feeType ? 0 : a.feeType === 'FREE' ? -1 : 1));
    } else if (sortBy === 'FEE_LOW') {
      list = [...list].sort((a, b) => (a.feePerDay || 0) - (b.feePerDay || 0));
    } else if (sortBy === 'TITLE') {
      list = [...list].sort((a, b) => a.title.localeCompare(b.title));
    }

    return list;
  }, [result.items, feeFilter, sortBy]);

  const hasActiveFilters = Boolean(search.trim() || category || feeFilter !== 'ALL' || sortBy !== 'NEWEST');

  function resetFilters() {
    setSearch('');
    setDebouncedSearch('');
    setCategory('');
    setFeeFilter('ALL');
    setSortBy('NEWEST');
  }

  return (
    <PageEntrance>
      <section aria-labelledby="browse-title">
        <div className="sc-page-head">
          <div>
            <div className="sc-page-head__eyebrow">
              <Compass size={14} aria-hidden="true" />
              <span>{user?.community?.name || 'Community Catalog'}</span>
            </div>
            <h1 id="browse-title" className="sc-page-head__title">
              Browse community items
            </h1>
            <p className="sc-page-head__subtitle">
              Discover active items shared by members in your circle. Select any item to view details and request borrowing dates.
            </p>
          </div>

          <div className="sc-page-head__actions">
            <Link to="/items/new" className="sc-btn sc-btn--brand">
              <Plus />
              <span>Share an Item</span>
            </Link>
          </div>
        </div>

        {/* Filter Panel */}
        <div className="sc-browse-panel">
          <div className="sc-browse-controls">
            <div className="sc-input-wrap">
              <span className="sc-input-wrap__icon" aria-hidden="true">
                <Search />
              </span>
              <input
                type="search"
                className={`sc-input sc-input--with-icon${search ? ' sc-input--with-action' : ''}`}
                placeholder="Search by title or description..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Search items by title or description"
              />
              {search && (
                <button
                  type="button"
                  className="sc-input-toggle"
                  aria-label="Clear search"
                  onClick={() => setSearch('')}
                >
                  <X />
                </button>
              )}
            </div>

            <select
              className="sc-select"
              value={feeFilter}
              onChange={(e) => setFeeFilter(e.target.value)}
              aria-label="Filter by fee type"
            >
              <option value="ALL">All pricing</option>
              <option value="FREE">Free only</option>
              <option value="PAID">Paid per day</option>
            </select>

            <select
              className="sc-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort items"
            >
              <option value="NEWEST">Newest first</option>
              <option value="FREE_FIRST">Free items first</option>
              <option value="FEE_LOW">Lowest daily fee</option>
              <option value="TITLE">Title (A–Z)</option>
            </select>
          </div>

          {/* Category Quick Pills */}
          <div className="sc-pills" role="group" aria-label="Filter by category">
            <button
              type="button"
              className={`sc-pill${category === '' ? ' sc-pill--active' : ''}`}
              aria-pressed={category === ''}
              onClick={() => setCategory('')}
            >
              All categories
            </button>
            {CATEGORIES.map((c) => (
              <button
                key={c.value}
                type="button"
                className={`sc-pill${category === c.value ? ' sc-pill--active' : ''}`}
                aria-pressed={category === c.value}
                onClick={() => setCategory(category === c.value ? '' : c.value)}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>

        {/* Status Bar */}
        {!loading && !result.error && (
          <div className="sc-browse-meta">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <span>
                Showing <strong style={{ color: 'var(--sc-text)' }}>{filteredItems.length}</strong>{' '}
                {filteredItems.length === 1 ? 'item' : 'items'}
              </span>
              {category && (
                <Badge variant="brand">
                  {CATEGORIES.find((c) => c.value === category)?.label}
                </Badge>
              )}
              {feeFilter !== 'ALL' && (
                <Badge variant="success">
                  {feeFilter === 'FREE' ? 'Free only' : 'Paid only'}
                </Badge>
              )}
            </div>

            {hasActiveFilters && (
              <button type="button" className="sc-btn sc-btn--ghost sc-btn--sm" onClick={resetFilters}>
                <SlidersHorizontal size={15} />
                <span>Reset filters</span>
              </button>
            )}
          </div>
        )}

        {/* States */}
        {loading && <ItemGridSkeleton count={6} />}

        {!loading && result.error && (
          <ErrorState
            title="Could not load community items"
            message={result.error}
            onRetry={() => setRetryCount((n) => n + 1)}
          />
        )}

        {!loading && !result.error && filteredItems.length === 0 && (
          <EmptyState
            icon={PackageOpen}
            title={hasActiveFilters ? 'No items match your filters' : 'No community items available yet'}
            description={
              hasActiveFilters
                ? 'Try clearing a filter or broadening your search terms to see more items from your community.'
                : 'Other members in your community have not shared items yet. Be the first to list something useful!'
            }
            actions={
              hasActiveFilters ? (
                <button type="button" className="sc-btn sc-btn--primary" onClick={resetFilters}>
                  Clear all filters
                </button>
              ) : (
                <Link to="/items/new" className="sc-btn sc-btn--brand">
                  <Plus />
                  <span>List an item</span>
                </Link>
              )
            }
          />
        )}

        {!loading && !result.error && filteredItems.length > 0 && (
          <div className="sc-item-grid">
            {filteredItems.map((item) => (
              <ItemCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </section>
    </PageEntrance>
  );
}
