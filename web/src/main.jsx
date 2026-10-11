import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './index.css';

try {
  if (localStorage.getItem('taskify-theme') === 'dark') document.documentElement.classList.add('dark');
} catch {}

// Posisi kursor untuk sorotan cahaya di tombol (lihat .cta::after di taskify.css).
document.addEventListener('pointermove', (e) => {
  const el = e.target.closest?.('.cta,.btn-glass,.btn-danger,.add,.add-list');
  if (!el) return;
  const r = el.getBoundingClientRect();
  el.style.setProperty('--mx', `${e.clientX - r.left}px`);
  el.style.setProperty('--my', `${e.clientY - r.top}px`);
}, { passive: true });

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
