import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { getApiConfigError } from './api/config';

const root = ReactDOM.createRoot(document.getElementById('root'));

const apiConfigError = getApiConfigError();

root.render(
  <React.StrictMode>
    {apiConfigError ? (
      <main role="alert" style={{ maxWidth: 640, margin: '4rem auto', padding: '1rem', fontFamily: 'sans-serif' }}>
        <h1>FinTrack is not configured yet</h1>
        <p>{apiConfigError}</p>
      </main>
    ) : <App />}
  </React.StrictMode>
);
