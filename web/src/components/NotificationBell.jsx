import { useEffect, useRef, useState } from 'react';
import { api } from '../lib/api.js';
import { ago } from '../lib/format.js';
import { chime } from '../lib/chime.js';
import { navigate } from '../lib/router.js';
import { Bell } from './Icons.jsx';

// Lonceng di menu atas. Dicek tiap menit, saat tab kembali aktif, dan tepat di jam pengingat berikutnya
// (server sekalian mengirim pengingat yang jamnya tiba). Notifikasi baru membunyikan suara.
export function NotificationBell({ onSettings }) {
  const [data, setData] = useState({ notifications: [], unread: 0 });
  const [open, setOpen] = useState(false);
  const [ring, setRing] = useState(false);
  const box = useRef(null);
  const last = useRef(null);
  const timer = useRef(null);

  const load = () => api('/notifications').then((d) => {
    const newest = d.notifications[0]?.id ?? 0;
    if (last.current !== null && newest > last.current && d.unread > 0) {
      chime();
      setRing(true);
      setTimeout(() => setRing(false), 1200);
    }
    last.current = newest;
    setData(d);
    clearTimeout(timer.current);
    const wait = d.next_at ? new Date(d.next_at) - Date.now() + 1000 : Infinity;
    if (wait < 60_000) timer.current = setTimeout(load, Math.max(wait, 1000));
  }).catch(() => {});

  useEffect(() => {
    load();
    const t = setInterval(load, 60_000);
    const onFocus = () => document.visibilityState === 'visible' && load();
    document.addEventListener('visibilitychange', onFocus);
    return () => { clearInterval(t); clearTimeout(timer.current); document.removeEventListener('visibilitychange', onFocus); };
  }, []);

  // Jumlah belum dibaca juga tampil di judul tab.
  useEffect(() => {
    document.title = data.unread ? `(${data.unread}) Taskify` : 'Taskify';
    return () => { document.title = 'Taskify'; };
  }, [data.unread]);

  useEffect(() => {
    if (!open) return;
    const close = (e) => { if (e.type === 'keydown' ? e.key === 'Escape' : !box.current?.contains(e.target)) setOpen(false); };
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', close);
    return () => { document.removeEventListener('pointerdown', close); document.removeEventListener('keydown', close); };
  }, [open]);

  async function readAll() {
    setData((d) => ({ ...d, unread: 0, notifications: d.notifications.map((n) => ({ ...n, read_at: n.read_at ?? new Date().toISOString() })) }));
    await api('/notifications/read-all', { method: 'POST' }).catch(() => {});
  }
  async function openItem(n) {
    setOpen(false);
    if (!n.read_at) {
      setData((d) => ({ ...d, unread: Math.max(0, d.unread - 1), notifications: d.notifications.map((x) => (x.id === n.id ? { ...x, read_at: new Date().toISOString() } : x)) }));
      api(`/notifications/${n.id}/read`, { method: 'POST' }).catch(() => {});
    }
    if (n.board_id) navigate(`/boards/${n.board_id}`);
  }

  return (
    <div className="bell-wrap" ref={box}>
      <button className={`icon-btn bell${ring ? ' ring' : ''}`} type="button" aria-haspopup="true" aria-expanded={open}
        aria-label={data.unread ? `Notifikasi, ${data.unread} belum dibaca` : 'Notifikasi'} onClick={() => setOpen(!open)}>
        <Bell size={19} />
        {data.unread > 0 && <b>{data.unread > 9 ? '9+' : data.unread}</b>}
      </button>
      {open && (
        <div className="bell-panel panel" role="dialog" aria-label="Notifikasi">
          <div className="bp-h">
            <strong>Notifikasi</strong>
            {data.unread > 0 && <button className="link-btn" type="button" onClick={readAll}>Tandai semua dibaca</button>}
          </div>
          {data.notifications.length === 0 ? (
            <p className="bp-f">Belum ada notifikasi. Atur pengingat di detail card: pilih hari, jam, lalu lonceng, email, atau Telegram.</p>
          ) : (
            <ul>
              {data.notifications.map((n) => (
                <li key={n.id}>
                  <button type="button" className={`bp-item${n.read_at ? '' : ' unread'}`} onClick={() => openItem(n)}>
                    <span className="bp-t">{n.message}</span>
                    <span className="bp-m muted">{ago(n.created_at)}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          <p className="bp-f">Bunyi, email, dan Telegram. <button className="link-btn" type="button" onClick={() => { setOpen(false); onSettings(); }}>Atur</button></p>
        </div>
      )}
    </div>
  );
}
