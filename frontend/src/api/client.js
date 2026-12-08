const rawBase = (
  import.meta.env.VITE_API_URL || 'http://localhost:5001'
).replace(/\/+$/, '');

export const API_BASE_URL = rawBase.endsWith('/api/v1')
  ? rawBase
  : `${rawBase}/api/v1`;

export function authHeaders(token) {
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}
