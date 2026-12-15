const TOKEN_KEY = 'sharecircle_token';
const API_BASE = (import.meta.env?.VITE_API_URL || '').replace(/\/+$/, '');

// The only place that touches the stored token.
export const tokenStorage = {
  get() {
    try {
      return localStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  },
  set(token) {
    try {
      localStorage.setItem(TOKEN_KEY, token);
    } catch {
      // storage unavailable: the session just will not survive a refresh
    }
  },
  clear() {
    try {
      localStorage.removeItem(TOKEN_KEY);
    } catch {
      // nothing to clear
    }
  },
};

export class ApiError extends Error {
  constructor(status, message, errors) {
    super(message);
    this.status = status;
    this.errors = errors || [];
  }
}

// AuthContext registers a function here so any 401 on a protected call logs the user out.
let onUnauthorized = null;
export function setUnauthorizedHandler(handler) {
  onUnauthorized = handler;
}

// Turns [{ field, message }] from a 400 response into { field: message }.
export function fieldErrorsFrom(err) {
  const result = {};
  for (const item of err.errors || []) {
    if (item.field && !result[item.field]) result[item.field] = item.message;
  }
  return result;
}

/**
 * Calls the API and returns the `data` field of the response.
 * Throws ApiError { status, message, errors } for any failure.
 *
 *   const items = await apiFetch('/items?search=drill');
 *   const created = await apiFetch('/items', { method: 'POST', body: { title: '...' } });
 */
export async function apiFetch(path, { method = 'GET', body, headers = {} } = {}) {
  const token = tokenStorage.get();
  const isFormData = body instanceof FormData;

  let response;
  try {
    response = await fetch(`${API_BASE}/api${path}`, {
      method,
      headers: {
        ...(body && !isFormData ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...headers,
      },
      body: body ? (isFormData ? body : JSON.stringify(body)) : undefined,
    });
  } catch {
    throw new ApiError(0, 'Cannot reach the server. Check your connection and try again.');
  }

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    // empty or non-JSON body
  }

  if (!response.ok) {
    if (response.status === 401 && token && !path.startsWith('/auth/') && onUnauthorized) {
      onUnauthorized();
    }
    throw new ApiError(response.status, payload?.message || 'Something went wrong', payload?.errors);
  }

  return payload?.data;
}
