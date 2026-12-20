import './styles.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App.tsx';
import { $ } from './lib/dom.ts';

createRoot($('#app')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
