// Server lokal untuk dev. Di Vercel, entry-nya api/index.js.
// Tanpa DATABASE_URL, API memakai PostgreSQL in-memory (PGlite) supaya bisa langsung dicoba; datanya hilang saat server berhenti.
import { createApp } from './app.js';

process.env.JWT_SECRET ??= 'dev-only-secret';
let db;
if (!process.env.DATABASE_URL) {
  const { testDb } = await import('./test-db.js');
  db = await testDb();
  console.log('DATABASE_URL kosong: memakai database in-memory (PGlite).');
}

const port = process.env.PORT || 3001;
createApp({ db }).listen(port, () => console.log(`API jalan di http://localhost:${port}`));
