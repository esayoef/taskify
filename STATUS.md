# STATUS Taskify

Catatan bersama tim. Perbarui setiap kali ada pekerjaan selesai atau keputusan baru.

## Terakhir diperbarui
2026-10-11 · Andrew (DevOps)

## Selesai
- PRD v0.2 (`docs/PRD.md`), prototype klik + Figma, logo Alur Node.
- API P0 (PR #2) dan halaman P0 (PR #3).
- Kerangka repo (PR #1): web (React + Vite + Tailwind v4), API Express siap Vercel, skema database awal (`db/migrations/001_init.sql`), `GET /api/health`, CI build + tes.

## Sedang dikerjakan
- Andrew: deploy ke Vercel + Supabase. Panduan `docs/DEPLOY.md`, SQL awal `db/supabase/setup.sql`.

## Berikutnya (P0)
| Siapa | Pekerjaan |
|---|---|
| Davie | Setelah PR #2: lonceng notifikasi, pengingat (`/api/cron/reminders`), lampiran (P1) |
| Nexon | Setelah PR #3: lonceng notifikasi, pengaturan notifikasi, lampiran di Modal Card (P1) |
| Jarvis | Test plan dari PRD + prototype |
| Andrew | Setelah deploy: bot Telegram, impor alur n8n (reset demo, health, pengingat) |

## Keputusan
- Tema: terang sebagai default, toggle gelap ikut di versi 1 (usulan David, 2026-10-11).
- Repo private `esayoef/taskify` (izin Bos, 2026-10-11).
- Pengingat: lonceng + email + Telegram. WhatsApp tidak dipakai.
- Database Supabase, juga untuk storage lampiran (pilihan Bos, 2026-10-11).

## Belum diputuskan
- (kosong)
