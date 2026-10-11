# STATUS Taskify

Catatan bersama tim. Perbarui setiap kali ada pekerjaan selesai atau keputusan baru.

## Terakhir diperbarui
2026-10-11 · Andrew (DevOps)

## Selesai
- PRD v0.2 (`docs/PRD.md`), prototype klik + Figma, logo Alur Node.
- Kerangka repo: web (React + Vite + Tailwind v4), API Express siap Vercel, skema database awal (`db/migrations/001_init.sql`), `GET /api/health`, CI build + tes.

## Sedang dikerjakan
- (kosong)

## Berikutnya (P0)
| Siapa | Pekerjaan |
|---|---|
| Davie | Auth (daftar, masuk, keluar, akun demo, JWT cookie httpOnly), CRUD Board/List/Card/Checklist, urutan `position` |
| Nexon | Halaman Landing, Masuk/Daftar, Daftar Board, Isi Board dengan dnd-kit, Modal Card, sesuai prototype |
| Jarvis | Test plan dari PRD + prototype |
| Andrew | Project Vercel, database Neon/Supabase, env `DATABASE_URL` `JWT_SECRET` `CRON_SECRET` |

## Keputusan
- Tema: terang sebagai default, toggle gelap ikut di versi 1 (usulan David, 2026-10-11).
- Repo private `esayoef/taskify` (izin Bos, 2026-10-11).
- Pengingat: lonceng + email + Telegram. WhatsApp tidak dipakai.

## Belum diputuskan
- Neon atau Supabase untuk database (Supabase juga bisa dipakai untuk storage lampiran).
