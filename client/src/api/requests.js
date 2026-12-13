import { apiFetch } from './client.js';

// Create a borrowing request for an item.
export const createBorrowRequest = (payload) =>
  apiFetch('/requests', { method: 'POST', body: payload });

// Get requests made by the logged-in user.
export const fetchMyRequests = () =>
  apiFetch('/requests/mine');

// Get requests received by the logged-in user.
export const fetchIncomingRequests = () =>
  apiFetch('/requests/incoming');

// Approve a pending borrowing request.
export const approveRequest = (id) =>
  apiFetch(`/requests/${id}/approve`, { method: 'PATCH' });

// Decline a pending borrowing request.
export const declineRequest = (id) =>
  apiFetch(`/requests/${id}/decline`, { method: 'PATCH' });

// Cancel a pending or approved borrowing request.
export const cancelRequest = (id) =>
  apiFetch(`/requests/${id}/cancel`, { method: 'PATCH' });

// Mark an approved request as collected.
export const collectRequest = (id) =>
  apiFetch(`/requests/${id}/collect`, { method: 'PATCH' });

// Mark an active request as returned.
export const returnRequest = (id) =>
  apiFetch(`/requests/${id}/return`, { method: 'PATCH' });
