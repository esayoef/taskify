import { Logo } from './Logo.jsx';
import { Arrow } from './Icons.jsx';
import { NotificationBell } from './NotificationBell.jsx';
import { navigate } from '../lib/router.js';

export function Nav({ user, onLogout, inert }) {
  return (
    <nav className="top" aria-label="Navigasi utama" inert={inert || undefined}>
      <button className="brand" type="button" onClick={() => navigate(user ? '/boards' : '/')}>
        <Logo bare />
      </button>
      {user ? (
        <>
          <div className="links"><a onClick={() => navigate('/boards')}>Board saya</a></div>
          <div className="user">
            <NotificationBell />
            <span className="avatar" title={user.name}>{user.name[0]?.toUpperCase()}</span>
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
    </nav>
  );
}
