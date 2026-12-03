// ---------------------------------------------------------------------------
// main.jsx — the entry point used by Vite.
// It finds <div id="root"> in index.html and renders <App/> inside it.
// ---------------------------------------------------------------------------
import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import { initTheme } from './lib/theme.js';
import './styles.css';

// Before rendering, so no frame of the wrong theme is ever shown.
initTheme();

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
