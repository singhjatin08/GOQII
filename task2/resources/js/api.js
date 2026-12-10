// Tiny fetch wrapper.
//  - The access token lives in memory only (never localStorage), so XSS can't lift it from storage.
//  - The refresh token is an httpOnly cookie the browser sends to /api/auth/* automatically.
//  - On a 401 we refresh once (shared across concurrent requests) and retry the original call.

let accessToken = null;
let onAuthFailure = () => {};

export class ApiError extends Error {
  constructor(status, message, data) {
    super(message);
    this.status = status;
    this.data = data;
  }
}

export const setAccessToken = (t) => { accessToken = t; };
export const setAuthFailureHandler = (fn) => { onAuthFailure = fn; };

let refreshing = null;
export function refreshSession() {
  if (!refreshing) {
    refreshing = fetch('/api/auth/refresh', { method: 'POST', credentials: 'include', headers: { Accept: 'application/json' } })
      .then(async (res) => {
        if (!res.ok) throw new ApiError(res.status, 'Session expired');
        const data = await res.json();
        accessToken = data.access_token;
        return data; // { user, access_token, expires_in }
      })
      .finally(() => { refreshing = null; });
  }
  return refreshing;
}

export async function request(path, { method = 'GET', body, auth = true } = {}) {
  const send = () =>
    fetch(`/api${path}`, {
      method,
      credentials: 'include',
      headers: {
        Accept: 'application/json',
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });

  let res = await send();

  if (res.status === 401 && auth) {
    try {
      await refreshSession();
      res = await send();
    } catch {
      accessToken = null;
      onAuthFailure(); // refresh token expired/revoked -> back to login
    }
  }

  if (res.status === 204) return null;
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(res.status, data?.message || data?.error || 'Request failed', data);
  return data;
}

export const api = {
  get:    (p)    => request(p),
  post:   (p, b) => request(p, { method: 'POST', body: b }),
  put:    (p, b) => request(p, { method: 'PUT', body: b }),
  patch:  (p, b) => request(p, { method: 'PATCH', body: b }),
  delete: (p)    => request(p, { method: 'DELETE' }),
};
