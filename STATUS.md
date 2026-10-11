# STATUS Taskify

Catatan bersama tim. Perbarui setiap kali ada pekerjaan selesai atau keputusan baru.

## Terakhir diperbarui
2026-10-11 · Davie (Back End)

## Selesai
- Live di https://ezaefrizal-taskify.vercel.app (Vercel auto-deploy dari main, DB Supabase).
- Pengingat per card: pilih tanggal + jam, kirim lewat lonceng dan/atau email (Resend). Lonceng notifikasi di menu atas. Cron `/api/cron/reminders` tiap menit lewat Supabase pg_cron.
- PRD v0.2 (`docs/PRD.md`), prototype klik + Figma, logo Alur Node.
- API P0 (PR #2) dan halaman P0 (PR #3).
- Kerangka repo (PR #1): web (React + Vite + Tailwind v4), API Express siap Vercel, skema database awal (`db/migrations/001_init.sql`), `GET /api/health`, CI build + tes.

## Sedang dikerjakan
- Andrew: pasang jadwal pengingat (pg_cron) dan `RESEND_API_KEY` di Vercel.

## Berikutnya (P0)
| Siapa | Pekerjaan |
|---|---|
| Davie | Lampiran (P1) |
| Nexon | Pengaturan notifikasi, lampiran di Modal Card (P1) |
| Jarvis | Test plan dari PRD + prototype |
| Andrew | Setelah deploy: bot Telegram, impor alur n8n (reset demo, health, pengingat) |

## Keputusan
- Tema: terang sebagai default, toggle gelap ikut di versi 1 (usulan David, 2026-10-11).
- Repo private `esayoef/taskify` (izin Bos, 2026-10-11).
- Pengingat: lonceng + email + Telegram. WhatsApp tidak dipakai.
- Database Supabase, juga untuk storage lampiran (pilihan Bos, 2026-10-11).

## Belum diputuskan
- (kosong)
