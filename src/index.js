import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import { Provider } from 'react-redux';
import store from './store/index' ;
import 'bootstrap/dist/css/bootstrap.min.css' ;
import { HelmetProvider } from 'react-helmet-async';

if (typeof window !== 'undefined') {
  window.addEventListener('error', (event) => {
    try {
      console.error('[GlobalError]', {
        message: event?.message || 'Unknown error',
        filename: event?.filename || '',
        lineno: event?.lineno ?? null,
        colno: event?.colno ?? null,
        error: event?.error ? String(event.error) : null,
      });
    } catch (_) {
      // Never crash inside global error observer
    }
  });

  window.addEventListener('unhandledrejection', (event) => {
    try {
      const reason = event?.reason;
      console.error('[UnhandledRejection]', {
        reason: reason instanceof Error ? reason.message : String(reason ?? 'Unknown rejection'),
        stack: reason instanceof Error ? reason.stack : undefined,
      });
    } catch (_) {
      // Never crash inside global rejection observer
    }
  });
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <HelmetProvider>
      <Provider store={store}>
        <App/>
      </Provider>
    </HelmetProvider>
  </React.StrictMode>
)


