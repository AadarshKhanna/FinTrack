import { resolveApiBaseUrl } from './config';

test('only development falls back to localhost', () => {
  expect(resolveApiBaseUrl('', 'development')).toBe('http://localhost:3001');
  expect(() => resolveApiBaseUrl('', 'production')).toThrow('REACT_APP_API_URL');
});

test('production requires HTTPS and rejects local addresses', () => {
  expect(resolveApiBaseUrl('https://example.test/', 'production')).toBe('https://example.test');
  expect(() => resolveApiBaseUrl('http://example.test', 'production')).toThrow();
  expect(() => resolveApiBaseUrl('https://localhost', 'production')).toThrow();
});

test('rejects credentials, queries, and malformed configuration', () => {
  for (const value of ['not-a-url', 'https://user:pass@example.test', 'https://example.test?a=1', 'https://example.test#section']) {
    expect(() => resolveApiBaseUrl(value, 'production')).toThrow();
  }
});
