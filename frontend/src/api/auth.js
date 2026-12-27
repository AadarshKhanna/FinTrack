import { apiUrl } from './config';

export function authHeaders(tokenKey = 'token', headers = {}) {
  const token = localStorage.getItem(tokenKey);
  const result = new Headers(headers);
  if (token) result.set('Authorization', 'Bearer ' + token);
  return result;
}

export function apiFetch(path, options = {}, tokenKey = 'token') {
  return fetch(apiUrl(path), { ...options, headers: authHeaders(tokenKey, options.headers) });
}
