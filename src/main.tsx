import React from 'react';
import { createRoot } from 'react-dom/client';
// Import Bootstrap first
import 'bootstrap/dist/css/bootstrap.min.css';
// Then import our custom styles to override Bootstrap
import './index.css';
import App from './App.tsx';

// Import Inter font
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import '@fontsource/inter/800.css';

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
