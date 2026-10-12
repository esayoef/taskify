import { useEffect, useState } from 'react';
import { api } from '../lib/api.js';
import { chime, setSound, soundOn } from '../lib/chime.js';
import { Modal } from '../components/Modal.jsx';

// Pengaturan notifikasi akun: bunyi (per browser), email, dan Telegram.
export function NotifySettings({ user, onUser, onClose }) {
  const [sound, setSoundState] = useState(soundOn());
  const [email, setEmail] = useState(user.notifyEmail);
  const [tg, setTg] = useState(user.notifyTelegram);
  const [link, setLink] = useState(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const linked = user.telegramLinked;

  // Setelah link dibuka, cek tiap 3 detik sampai bot menerima Start.
  useEffect(() => {
    if (!link || linked) return;
    const t = setInterval(() => api('/auth/me').then((r) => r.user.telegramLinked && onUser(r.user)).catch(() => {}), 3000);
    return () => clearInterval(t);
  }, [link, linked]);
  useEffect(() => { if (linked) setTg(true); }, [linked]);

  async function connect() {
    setErr('');
    try {
      setLink(await api('/telegram/link', { method: 'POST' }));
    } catch (e) {
      setErr(e.message);
    }
  }
  async function disconnect() {
    await api('/telegram/unlink', { method: 'POST' });
    setLink(null);
    setTg(false);
    onUser((await api('/auth/me')).user);
  }

  return (
    <Modal onClose={onClose} label="Pengaturan notifikasi">
      {(close) => {
        async function save() {
          setBusy(true);
          setSound(sound);
          try {
            onUser((await api('/auth/me', { method: 'PATCH', body: { notifyEmail: email, notifyTelegram: tg && linked } })).user);
            close();
          } catch (e) {
            setErr(e.message);
            setBusy(false);
          }
        }
        return (
          <>
            <h3>Pengaturan notifikasi</h3>
            <p className="lead-s">Pengingat selalu muncul di lonceng. Atur bunyi dan kanal tambahan:</p>
            <label className="tog"><input type="checkbox" checked={sound} onChange={(e) => setSoundState(e.target.checked)} />
              <span><strong>Bunyi notifikasi</strong><small>Berbunyi saat pengingat tiba, selama Taskify terbuka di browser ini. <button className="link-btn" type="button" onClick={(e) => { e.preventDefault(); chime({ force: true }); }}>Coba bunyi</button></small></span></label>
            <label className="tog"><input type="checkbox" checked={email} disabled={user.isDemo} onChange={(e) => setEmail(e.target.checked)} />
              <span><strong>Email</strong><small>{user.isDemo ? 'Akun demo tidak menerima email.' : `Dikirim ke ${user.email}`}</small></span></label>
            <label className="tog"><input type="checkbox" checked={tg && linked} disabled={!linked} onChange={(e) => setTg(e.target.checked)} />
              <span><strong>Telegram</strong><small>{linked ? <>Tersambung. <button className="link-btn" type="button" onClick={(e) => { e.preventDefault(); disconnect(); }}>Putuskan</button></> : 'Belum tersambung'}</small></span></label>
            {!linked && !user.isDemo && (
              <div className="tg-box">
                {link ? (
                  <>
                    <p>1. Buka bot di Telegram dan tekan <strong>Start</strong>.<br />2. Kembali ke sini, status berubah jadi tersambung.</p>
                    <a className="cta plain" href={link.url} target="_blank" rel="noopener noreferrer">Buka @{link.bot}</a>
                  </>
                ) : (
                  <>
                    <p>Terima pengingat card lewat bot Telegram Taskify.</p>
                    <button className="cta plain" type="button" onClick={connect}>Hubungkan Telegram</button>
                  </>
                )}
              </div>
            )}
            {user.isDemo && <p className="hint">Telegram bisa dihubungkan setelah daftar akun sendiri.</p>}
            {err && <p className="err" role="alert">{err}</p>}
            <div className="mfoot"><span />
              <div>
                <button className="btn-glass" type="button" onClick={close}>Batal</button>
                <button className="cta plain" type="button" onClick={save} disabled={busy}>Simpan</button>
              </div>
            </div>
          </>
        );
      }}
    </Modal>
  );
}
