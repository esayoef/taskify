# STATUS Taskify

Catatan bersama tim. Perbarui setiap kali ada pekerjaan selesai atau keputusan baru.

## Terakhir diperbarui
2026-10-11 · Nexon (Front End)

## Selesai
- PRD v0.2 (`docs/PRD.md`), prototype klik + Figma, logo Alur Node.
- Kerangka repo (PR #1): web (React + Vite + Tailwind v4), API Express siap Vercel, skema database awal (`db/migrations/001_init.sql`), `GET /api/health`, CI build + tes.

## Sedang dikerjakan
- Davie: API P0 (auth, akun demo, CRUD Board/List/Card/Checklist, reset demo) di PR #2. Referensi: `docs/API.md`.
- Nexon: halaman P0 (Landing, Masuk/Daftar, Daftar Board, Isi Board dengan dnd-kit, Modal Card, tema terang/gelap) di PR #3, dibangun di atas PR #2.

## Berikutnya (P0)
| Siapa | Pekerjaan |
|---|---|
| Davie | Setelah PR #2: lonceng notifikasi, pengingat (`/api/cron/reminders`), lampiran (P1) |
| Nexon | Setelah PR #3: lonceng notifikasi, pengaturan notifikasi, lampiran di Modal Card (P1) |
| Jarvis | Test plan dari PRD + prototype |
| Andrew | Project Vercel, database Neon/Supabase, env `DATABASE_URL` `JWT_SECRET` `CRON_SECRET` |

## Keputusan
- Tema: terang sebagai default, toggle gelap ikut di versi 1 (usulan David, 2026-10-11).
- Repo private `esayoef/taskify` (izin Bos, 2026-10-11).
- Pengingat: lonceng + email + Telegram. WhatsApp tidak dipakai.

## Belum diputuskan
- Neon atau Supabase untuk database (Supabase juga bisa dipakai untuk storage lampiran).
