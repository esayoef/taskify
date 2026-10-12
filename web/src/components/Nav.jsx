import { Logo } from './Logo.jsx';
import { Arrow } from './Icons.jsx';
import { NotificationBell } from './NotificationBell.jsx';
import { navigate } from '../lib/router.js';

import { useState } from 'react';
import { NotifySettings } from '../pages/NotifySettings.jsx';

export function Nav({ user, onUser, onLogout, inert }) {
  const [settings, setSettings] = useState(false);
  return (
    <nav className="top" aria-label="Navigasi utama" inert={inert || undefined}>
      <button className="brand" type="button" onClick={() => navigate(user ? '/boards' : '/')}>
        <Logo bare />
      </button>
      {user ? (
        <>
          <div className="links"><a onClick={() => navigate('/boards')}>Board saya</a></div>
          <div className="user">
            <NotificationBell onSettings={() => setSettings(true)} />
            <button className="avatar" type="button" title={`${user.name} · Pengaturan notifikasi`} aria-label="Pengaturan notifikasi"
              onClick={() => setSettings(true)}>{user.name[0]?.toUpperCase()}</button>
            <button className="btn-glass" type="button" onClick={onLogout}>Keluar</button>
          </div>
        </>
      ) : (
        <>
          <div className="links">
            <a onClick={() => navigate('/')}>Beranda</a>
            <a href="/#fitur">Fitur</a>
            <a href="/#teknologi">Teknologi</a>
          </div>
          <button className="btn-glass" type="button" onClick={() => navigate('/register')}>Daftar <Arrow size={16} /></button>
        </>
      )}
      {settings && user && <NotifySettings user={user} onUser={onUser} onClose={() => setSettings(false)} />}
    </nav>
  );
}
