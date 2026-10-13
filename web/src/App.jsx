import { useEffect, useState } from 'react';
import { api } from './lib/api.js';
import { matchRoute, navigate, usePath } from './lib/router.js';
import { Nav } from './components/Nav.jsx';
import { ThemeToggle } from './components/ThemeToggle.jsx';
import { NetworkBg } from './components/NetworkBg.jsx';
import { ToastProvider, useToast } from './components/Toast.jsx';
import { Hero, Landing } from './pages/Landing.jsx';
import { Auth } from './pages/Auth.jsx';
import { Boards } from './pages/Boards.jsx';
import { Board } from './pages/Board.jsx';

function useTheme() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'));
  const toggle = () => {
    const apply = () => {
      const next = !document.documentElement.classList.contains('dark');
      document.documentElement.classList.toggle('dark', next);
      try { localStorage.setItem('taskify-theme', next ? 'dark' : 'light'); } catch {}
      setDark(next);
    };
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return apply();
    if (document.startViewTransition) return document.startViewTransition(apply);
    document.documentElement.classList.add('theme-anim');
    apply();
    setTimeout(() => document.documentElement.classList.remove('theme-anim'), 700);
  };
  return [dark, toggle];
}

function Shell() {
  const path = usePath();
  const route = matchRoute(path);
  const [user, setUser] = useState(undefined); // undefined = masih dicek
  const [demoBusy, setDemoBusy] = useState(false);
  const [dark, toggleTheme] = useTheme();
  const toast = useToast();

  useEffect(() => {
    api('/auth/me').then((r) => setUser(r.user)).catch(() => setUser(null));
  }, []);

  const isApp = route.name === 'boards' || route.name === 'board';
  const isAuth = route.name === 'login' || route.name === 'register';

  // Rute yang butuh login diarahkan ke /login. Yang sudah login tetap bisa membuka /login untuk ganti akun.
  useEffect(() => {
    if (user === undefined) return;
    if (isApp && !user) navigate('/login', { replace: true });
    if (route.name === 'notfound') navigate(user ? '/boards' : '/', { replace: true });
  }, [user, path]);

  useEffect(() => {
    document.body.classList.toggle('is-app', isApp);
    document.body.classList.toggle('is-auth', isAuth);
  }, [isApp, isAuth]);

  const login = (u) => { setUser(u); navigate('/boards'); };
  async function demo() {
    setDemoBusy(true);
    try {
      login((await api('/auth/demo', { method: 'POST' })).user);
    } catch (e) {
      toast(e.message);
    } finally {
      setDemoBusy(false);
    }
  }
  async function logout(to = '/') {
    await api('/auth/logout', { method: 'POST' }).catch(() => {});
    setUser(null);
    navigate(to);
  }

  const ready = user !== undefined;
  let page = null;
  if (route.name === 'landing') page = <Landing onDemo={demo} busy={demoBusy} user={user} onLogout={() => logout('/')} />;
  else if (isAuth) page = <Auth key={route.name} mode={route.name} user={user} onLogin={login} onLogout={() => logout(path)} onDemo={demo} busy={demoBusy} />;
  else if (ready && user && route.name === 'boards') page = <Boards user={user} />;
  else if (ready && user && route.name === 'board') page = <Board key={route.id} id={route.id} user={user} />;

  return (
    <>
      <div className="glow" aria-hidden="true"><span className="a" /><span className="b" /></div>
      <NetworkBg active={isApp} />
      {isAuth && (
        <div className="auth-bg" aria-hidden="true">
          <div className="wrap"><div className="main"><Nav inert /><Hero /></div></div>
        </div>
      )}
      <div className="wrap">
        <div className="main app page-in" key={path}>
          <Nav user={isApp ? user : null} onUser={setUser} onLogout={() => logout('/')} />
          {page}
          <footer className="copy">© 2026 Eza Efrizal</footer>
        </div>
      </div>
      <ThemeToggle dark={dark} onToggle={toggleTheme} />
    </>
  );
}

export default function App() {
  return <ToastProvider><Shell /></ToastProvider>;
}
