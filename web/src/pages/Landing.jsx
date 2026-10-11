import { Arrow } from '../components/Icons.jsx';
import { navigate } from '../lib/router.js';

export function Hero({ onDemo, busy }) {
  return (
    <section className="hero">
      <div>
        <span className="badge"><b>Gratis</b>Tanpa daftar, langsung coba akun demo</span>
        <h1>Kerja lebih rapi, <em>selesai lebih cepat</em></h1>
        <p className="sub">Atur proyek di Board, susun tahapan dengan List, pecah tugas besar jadi Checklist, dan dapat pengingat sebelum tenggat.</p>
        <div className="ctas">
          <button className="cta" type="button" onClick={onDemo} disabled={busy}>
            {busy ? 'Menyiapkan demo...' : 'Coba Akun Demo'} <span className="arr"><Arrow /></span>
          </button>
          <button className="btn-glass" type="button" onClick={() => navigate('/login')}>Masuk</button>
        </div>
        <p className="meta">Akun demo: <code>demo@taskify.app</code> · data demo direset tiap hari</p>
      </div>
      <div className="orb-zone" aria-hidden="true"><div className="orb" /></div>
    </section>
  );
}

export function Landing(props) {
  return (
    <>
      <Hero {...props} />
      <section className="feat4" id="fitur">
        <article className="panel"><h3>Board</h3><p>Papan untuk tiap proyek, besar atau kecil.</p></article>
        <article className="panel"><h3>List</h3><p>Tahapan kerja: To Do, Doing, Review, Done, atau buat sendiri.</p></article>
        <article className="panel"><h3>Card</h3><p>Detail tugas, prioritas, dan tenggat.</p></article>
        <article className="panel"><h3>Checklist</h3><p>Pecah tugas besar jadi langkah kecil yang bisa dicentang.</p></article>
      </section>
      <section className="logos" id="teknologi">
        <p>Dibangun dengan</p>
        <ul><li>React</li><li>Vite</li><li>Tailwind</li><li>Node.js</li><li>PostgreSQL</li></ul>
      </section>
    </>
  );
}
