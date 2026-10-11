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

3. **Deploy**. Cek `https://<domain>/api/health` harus menjawab `{"ok":true,"db":"ok"}`.
4. Coba **Masuk sebagai demo** di halaman utama. Akun demo dibuat otomatis saat pertama dipakai.

## Migrasi berikutnya
File baru di `db/migrations/` dijalankan dengan `DATABASE_URL=... npm run migrate` dari laptop, atau tempel SQL-nya di SQL Editor lalu catat namanya di tabel `schema_migrations`.
