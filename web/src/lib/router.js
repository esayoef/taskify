import { useEffect, useState } from 'react';

// Router kecil berbasis history: cukup untuk 5 rute Taskify.
export function navigate(to, { replace = false } = {}) {
  if (to === location.pathname) return;
  history[replace ? 'replaceState' : 'pushState'](null, '', to);
  window.dispatchEvent(new Event('popstate'));
  window.scrollTo({ top: 0 });
}

export function usePath() {
  const [path, setPath] = useState(location.pathname);
  useEffect(() => {
    const on = () => setPath(location.pathname);
    window.addEventListener('popstate', on);
    return () => window.removeEventListener('popstate', on);
  }, []);
  return path;
}

export function matchRoute(path) {
  if (path === '/') return { name: 'landing' };
  if (path === '/login') return { name: 'login' };
  if (path === '/register') return { name: 'register' };
  if (path === '/boards') return { name: 'boards' };
  const m = path.match(/^\/boards\/(\d+)$/);
  if (m) return { name: 'board', id: Number(m[1]) };
  return { name: 'notfound' };
}
