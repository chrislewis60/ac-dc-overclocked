import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.js';
import './styles/base.css';
import './styles/modern.css';
import './styles/mono.css';

const root = document.getElementById('root');
if (!root) {
  throw new Error('The page is missing the React root element');
}

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
