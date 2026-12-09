import { getAuthToken } from '../lib/api';

const QUEUE_KEY = 'parkease:syncQueue';
const rawEnvUrl = import.meta.env.VITE_API_URL;
const API_BASE =
  import.meta.env.PROD && (!rawEnvUrl || rawEnvUrl.includes('localhost'))
    ? '/api'
    : rawEnvUrl || 'http://localhost:5000/api';

export async function syncEvent(path, body, method = 'POST') {
  try {
    const token = getAuthToken();
    const res = await fetch(`${API_BASE}${path}`, {
      method,
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(body),
    });
    if (!res.ok) throw new Error('Bad status');
    return await res.json();
  } catch {
    const q = JSON.parse(localStorage.getItem(QUEUE_KEY) || '[]');
    q.push({ path, body, method, at: Date.now() });
    localStorage.setItem(QUEUE_KEY, JSON.stringify(q));
    return null;
  }
}

export async function flushQueue() {
  const q = JSON.parse(localStorage.getItem(QUEUE_KEY) || '[]');
  if (!q.length) return;
  localStorage.removeItem(QUEUE_KEY);
  for (const item of q) {
    await syncEvent(item.path, item.body, item.method || 'POST');
  }
}

if (typeof window !== 'undefined') {
  window.addEventListener('online', flushQueue);
}
