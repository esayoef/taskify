# Taskify

Aplikasi manajemen tugas ala kanban (Board, List, Card, Checklist, pengingat tenggat) untuk portofolio Eza Efrizal.

## Struktur
| Folder | Isi |
|---|---|
| `web/` | Frontend React + Vite + Tailwind v4 |
| `server/` | API Express (routes, koneksi database, migrasi, tes) |
| `api/index.js` | Entry Vercel Function, meneruskan `/api/*` ke Express |
| `db/migrations/` | File SQL PostgreSQL, dijalankan berurutan |
| `docs/` | PRD dan catatan serah terima desain |

## Menjalankan lokal
```bash
npm install
cp .env.example .env      # isi DATABASE_URL dan JWT_SECRET (tanpa DATABASE_URL, API memakai PGlite di memori)
npm run migrate           # buat tabel
npm run dev:api           # API di http://localhost:3001
npm run dev:web           # web di http://localhost:5173 (proxy /api ke 3001)
npm test                  # tes API
```

## Desain
- Prototype klik dan token warna: lihat `docs/HANDOFF-design.md`.
- Logo: `web/public/logo.svg` (komponen `web/src/components/Logo.jsx`).
