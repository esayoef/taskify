# Deploy Taskify (Vercel + Supabase)

## 1. Supabase (database)
1. Buka https://supabase.com/dashboard, **New project**. Nama `taskify`, region **Southeast Asia (Singapore)**, simpan password database.
2. **SQL Editor** > New query > tempel isi `db/supabase/setup.sql` > **Run**. Tabel users, boards, lists, cards, checklist_items, attachments, notifications terbentuk.
3. Tombol **Connect** (atas) > tab **Connection String** > pilih **Transaction pooler** (port 6543). Salin URI-nya dan ganti `[YOUR-PASSWORD]` dengan password tadi. Ini `DATABASE_URL`.

Transaction pooler dipilih karena Vercel Functions membuka koneksi pendek per request.

## 2. Vercel (web + API)
1. https://vercel.com/new > Import `esayoef/taskify`. Framework preset: **Other**. Build command dan output sudah diatur di `vercel.json`.
2. Environment Variables (Production):

| Nama | Isi |
|---|---|
| `DATABASE_URL` | URI transaction pooler dari langkah 1.3 |
| `JWT_SECRET` | string acak panjang (mis. hasil `openssl rand -hex 32`) |
| `CRON_SECRET` | string acak lain, dipakai n8n untuk `/api/cron/*` |
| `RESEND_API_KEY` | (opsional) kunci API dari resend.com untuk email pengingat. Tanpa ini email dilewati, lonceng tetap jalan |
| `EMAIL_FROM` | (opsional) pengirim email, mis. `Taskify <pengingat@domainmu.com>`. Default `onboarding@resend.dev`, yang hanya bisa mengirim ke email pemilik akun Resend sampai domain diverifikasi |
| `TELEGRAM_BOT_TOKEN` | (opsional) token bot dari @BotFather. Webhook terpasang otomatis saat pengguna pertama menekan Hubungkan Telegram |
| `APP_URL` | (opsional) alamat aplikasi untuk link di email. Default `https://ezaefrizal-taskify.vercel.app` |

3. **Deploy**. Cek `https://<domain>/api/health` harus menjawab `{"ok":true,"db":"ok"}`.
4. Coba **Masuk sebagai demo** di halaman utama. Akun demo dibuat otomatis saat pertama dipakai.

## Migrasi berikutnya
File baru di `db/migrations/` dijalankan dengan `DATABASE_URL=... npm run migrate` dari laptop, atau tempel SQL-nya di SQL Editor lalu catat namanya di tabel `schema_migrations`.

## Jadwal pengingat (tiap menit)
Lonceng sudah muncul sendiri saat pengguna membuka aplikasi. Supaya email tetap terkirim walau aplikasi tidak dibuka, Supabase memanggil `/api/cron/reminders` tiap menit. Jalankan sekali di SQL Editor (ganti `<CRON_SECRET>`):

```sql
create extension if not exists pg_cron;
create extension if not exists pg_net;
select cron.schedule('taskify-reminders', '* * * * *', $$
  select net.http_post(
    url := 'https://ezaefrizal-taskify.vercel.app/api/cron/reminders',
    headers := '{"Authorization": "Bearer <CRON_SECRET>"}'::jsonb
  )
$$);
```
