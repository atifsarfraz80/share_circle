import { apiFetch } from './client.js';

export const registerRequest = (payload) =>
  apiFetch('/auth/register', { method: 'POST', body: payload });

export const loginRequest = (payload) =>
  apiFetch('/auth/login', { method: 'POST', body: payload });

export const fetchMe = () => apiFetch('/users/me');
