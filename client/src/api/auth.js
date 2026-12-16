import { apiFetch } from './client.js';

export const registerRequest = (payload) =>
  apiFetch('/auth/register', { method: 'POST', body: payload });

export const loginRequest = (payload) =>
  apiFetch('/auth/login', { method: 'POST', body: payload });

export const forgotPasswordRequest = (payload) =>
  apiFetch('/auth/forgot-password', { method: 'POST', body: payload });

export const resetPasswordRequest = (payload) =>
  apiFetch('/auth/reset-password', { method: 'POST', body: payload });

export const fetchMe = () => apiFetch('/users/me');
