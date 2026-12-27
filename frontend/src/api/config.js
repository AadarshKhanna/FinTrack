const DEVELOPMENT_API_URL = 'http://localhost:3001';

export function resolveApiBaseUrl(value, mode) {
  const configured = typeof value === 'string' ? value.trim() : '';
  if (!configured && mode === 'development') return DEVELOPMENT_API_URL;
  if (!configured) throw new Error('Set REACT_APP_API_URL to your HTTPS backend URL before building FinTrack.');
  let url;
  try {
    url = new URL(configured);
  } catch {
    throw new Error('REACT_APP_API_URL must be a valid absolute URL.');
  }
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
  if (url.username || url.password || url.search || url.hash ||
      (url.protocol !== 'https:' && !(mode === 'development' && local && url.protocol === 'http:')) ||
      (local && mode !== 'development')) {
    throw new Error('REACT_APP_API_URL must be an HTTPS backend URL (localhost is development-only).');
  }
  return url.href.replace(/\/+$/, '');
}

export function getApiBaseUrl() {
  return resolveApiBaseUrl(process.env.REACT_APP_API_URL, process.env.NODE_ENV);
}

export function apiUrl(path) {
  if (typeof path !== 'string' || !path.startsWith('/') || path.startsWith('//')) {
    throw new Error('API path must start with a single slash.');
  }
  return getApiBaseUrl() + path;
}

export function getApiConfigError() {
  try {
    getApiBaseUrl();
    return null;
  } catch (error) {
    return error.message;
  }
}
