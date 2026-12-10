import { apiFetch } from './client.js';

// One function per endpoint in docs/API.md. Each returns the `data` field
// or throws an ApiError (see api/client.js).

// Browse: active items from other members. Both filters are optional.
export function fetchItems({ search = '', category = '' } = {}) {
  const params = new URLSearchParams();
  if (search.trim()) params.set('search', search.trim());
  if (category) params.set('category', category);
  const query = params.toString();
  return apiFetch(`/items${query ? `?${query}` : ''}`);
}

// My Items: everything I own, including deactivated items.
export const fetchMyItems = () => apiFetch('/items/mine');

export const fetchItem = (id) => apiFetch(`/items/${id}`);

export const createItem = (payload) =>
  apiFetch('/items', { method: 'POST', body: payload });

export const updateItem = (id, payload) =>
  apiFetch(`/items/${id}`, { method: 'PUT', body: payload });

// Soft delete: the server sets isActive to false.
export const deleteItem = (id) => apiFetch(`/items/${id}`, { method: 'DELETE' });
