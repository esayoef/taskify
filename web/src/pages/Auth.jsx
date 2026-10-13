import { useState } from 'react';
import { api } from '../lib/api.js';
import { navigate } from '../lib/router.js';

export function Auth({ mode, user, onLogin, onLogout, onDemo, busy }) {
  const reg = mode === 'register';
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [err, setErr] = useState('');
  const [sending, setSending] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    const email = form.email.trim();
    let m = '';
    if (reg && !form.name.trim()) m = 'Nama wajib diisi.';
    else if (!/^\S+@\S+\.\S+$/.test(email)) m = 'Format email belum benar.';
    else if (form.password.length < 8) m = 'Password minimal 8 karakter.';
    if (m) return setErr(m);
    setErr('');
    setSending(true);
    try {
      const body = reg ? { name: form.name.trim(), email, password: form.password } : { email, password: form.password };
      const { user } = await api(`/auth/${reg ? 'register' : 'login'}`, { method: 'POST', body });
      onLogin(user);
    } catch (e2) {
      setErr(e2.message);
      setSending(false);
    }
  }

  // Sesi lama masih aktif: tampilkan dulu, jangan langsung dilempar ke board.
  if (user) {
    return (
      <div className="auth panel">
        <h2>Kamu sudah masuk</h2>
        <p className="lead">Sebagai <b>{user.isDemo ? 'Akun Demo' : user.name}</b>{user.isDemo ? '' : ` (${user.email})`}.</p>
        <button className="cta plain full" type="button" onClick={() => navigate('/boards')}>Buka board saya</button>
        <div className="divider">atau</div>
        <button className="btn-glass full" style={{ justifyContent: 'center', padding: 12 }} type="button" onClick={onLogout}>
          Keluar, lalu {reg ? 'daftar akun baru' : 'masuk dengan akun lain'}
        </button>
      </div>
    );
  }

  return (
    <form className="auth panel" onSubmit={submit} noValidate>
      <h2>{reg ? 'Buat akun' : 'Masuk ke Taskify'}</h2>
      <p className="lead">{reg ? 'Gratis. Board kamu hanya bisa dilihat olehmu.' : 'Lanjutkan board yang sudah kamu buat.'}</p>
      {reg && (
        <div className="field"><label htmlFor="f-name">Nama</label>
          <input id="f-name" autoComplete="name" placeholder="Eza Efrizal" value={form.name} onChange={set('name')} /></div>
      )}
      <div className="field"><label htmlFor="f-email">Email</label>
        <input id="f-email" type="email" autoComplete="email" placeholder="kamu@email.com" value={form.email} onChange={set('email')} /></div>
      <div className="field"><label htmlFor="f-pass">Password</label>
        <input id="f-pass" type="password" autoComplete={reg ? 'new-password' : 'current-password'} placeholder="Minimal 8 karakter" value={form.password} onChange={set('password')} /></div>
      {err && <p className="err" role="alert">{err}</p>}
      <button className="cta plain full" type="submit" disabled={sending}>{sending ? 'Memproses...' : reg ? 'Daftar' : 'Masuk'}</button>
      <div className="divider">atau</div>
      <button className="btn-glass full" style={{ justifyContent: 'center', padding: 12 }} type="button" onClick={onDemo} disabled={busy}>
        {busy ? 'Menyiapkan demo...' : 'Coba Akun Demo'}
      </button>
      <p className="switch">
        {reg ? <>Sudah punya akun? <a onClick={() => navigate('/login')}>Masuk</a></> : <>Belum punya akun? <a onClick={() => navigate('/register')}>Daftar</a></>}
      </p>
    </form>
  );
}
