import { useEffect, useState } from 'react';
import { Logo } from './components/Logo.jsx';

// Kerangka awal. Halaman Landing, Masuk, Daftar Board, Isi Board, dan Modal Card dibangun Nexon sesuai prototype.
export default function App() {
  const [api, setApi] = useState('memeriksa...');

  useEffect(() => {
    fetch('/api/health')
      .then((r) => r.json())
      .then((b) => setApi(b.ok ? 'tersambung' : 'bermasalah'))
      .catch(() => setApi('belum jalan'));
  }, []);

  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col items-start justify-center gap-6 px-4">
      <Logo />
      <h1 className="font-display text-5xl font-bold tracking-tight">
        Kerja lebih rapi, <span className="text-brand">selesai lebih cepat</span>
      </h1>
      <p className="text-muted">Status API: {api}</p>
      <button
        type="button"
        className="rounded-full border border-line bg-glass px-4 py-2 text-sm"
        onClick={() => document.documentElement.classList.toggle('dark')}
      >
        Ganti tema
      </button>
    </main>
  );
}
