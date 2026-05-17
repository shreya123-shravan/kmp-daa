import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { initKMPEngine } from './wasm';

document.documentElement.classList.add('dark');

// Initialize the KMP engine (loads WASM if available, falls back to JS C-port)
initKMPEngine();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
