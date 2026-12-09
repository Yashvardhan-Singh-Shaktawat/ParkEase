const rawEnvUrl = import.meta.env.VITE_API_URL;
export const API_BASE =
  import.meta.env.PROD && (!rawEnvUrl || rawEnvUrl.includes('localhost'))
    ? '/api'
    : rawEnvUrl || 'http://localhost:5000/api';
const AUTH_TOKEN_KEY = 'parkease:authToken';
const ADMIN_TOKEN_KEY = 'parkease:adminToken';

export function getAuthToken() {
  return localStorage.getItem(AUTH_TOKEN_KEY) || localStorage.getItem(ADMIN_TOKEN_KEY);
}

export function setAuthToken(token) {
  if (token) {
    localStorage.setItem(AUTH_TOKEN_KEY, token);
  } else {
    localStorage.removeItem(AUTH_TOKEN_KEY);
    localStorage.removeItem(ADMIN_TOKEN_KEY);
  }
}

export function getAdminToken() {
  return getAuthToken();
}

export function setAdminToken(token) {
  setAuthToken(token);
}

export async function apiFetch(path, options = {}) {
  const token = getAuthToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    credentials: 'include',
    headers,
  });

  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}));
    const err = new Error(errBody.error || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }

  return res.json();
}
