// ==============================================================================
// React Application Entry Point
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// ==============================================================================

import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';

// Mark forms as submitted/validated so empty required fields highlight in red
if (typeof document !== 'undefined') {
  document.addEventListener(
    'invalid',
    (e) => {
      const form = e.target?.form || e.target?.closest?.('form');
      if (form) form.classList.add('submitted-form');
    },
    true
  );
  document.addEventListener(
    'submit',
    (e) => {
      if (e.target?.tagName === 'FORM') {
        e.target.classList.add('submitted-form');
      }
    },
    true
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
