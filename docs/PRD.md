# PRD: Taskify (proyek portofolio)

Versi 0.2 · 11 Oktober 2026 · Penyusun: David (PM) · Pemilik: Bos (Esa)
Perubahan dari v0.1: nama produk jadi Taskify; List bisa diatur (default To Do, Doing, Review, Done); tambah Checklist, lampiran file, dan pengingat tenggat lewat email, Telegram, dan lonceng di aplikasi (WhatsApp tidak dipakai). Versi lama: PRD-v0.1.md.

## 1. Ringkasan
Taskify adalah aplikasi web ala Trello versi ringkas. Pengguna membuat **Board**, mengisinya dengan **List** (tahapan alur kerja), lalu menaruh **Card** berisi detail tugas, **Checklist**, lampiran, dan tenggat. Card bisa digeser antar List dengan drag and drop. Tujuannya menjadi proyek fullstack yang rapi untuk dipajang di ezaefrizal.vercel.app.

## 2. Tujuan
- Menunjukkan kemampuan fullstack: UI React, REST API, database, autentikasi, penyimpanan file, dan otomasi.
- Bisa dicoba recruiter dalam kurang dari 1 menit (akun demo).
- Tampilan Liquid Glass (lihat design/taskify-prototype.html). Tema terang atau gelap masih menunggu keputusan Bos.
- Latar halaman setelah login (Daftar Board, Isi Board, dst.): ThreeUI `ConstellationField` variant `connectivity-graph` (paket `@designcodeio/threeui`, MIT) dengan props mode light, speed 1, size 0.35, length 1.5, density 1, opacity 1, hue 0, saturation 1, brightness 1. Tidak dipakai di Landing dan Masuk.
- Halaman Masuk/Daftar: hero landing (orb biru besar di kanan tetap bergerak) tampil di belakang form dengan animasi fade + blur.

## 3. Bukan tujuan (versi 1)
- Kolaborasi realtime dan undang anggota tim.
- Komentar, label warna bebas, aplikasi mobile native.
- Notifikasi push di browser dan WhatsApp (API resmi berbayar, cara tidak resmi berisiko nomor diblokir).

## 4. Konsep inti
| Konsep | Arti di Taskify |
|---|---|
| **Board** | Papan untuk satu proyek, besar atau kecil. Milik satu user. |
| **List** | Kolom vertikal di dalam Board yang mewakili tahapan kerja. Board baru otomatis berisi To Do, Doing, Review, Done. List bisa ditambah, diganti nama, diurutkan, dan dihapus (kalau kosong). |
| **Card** | Satu tugas di dalam List: judul, deskripsi, prioritas, tenggat, Checklist, dan lampiran. |
| **Checklist** | Daftar sub-tugas di dalam Card yang bisa dicentang. Card menampilkan progres, mis. 2/5. |
| **Due date + pengingat** | Tenggat di Card. User memilih waktu pengingat (hari H atau 1 hari sebelumnya). Pengingat muncul di lonceng aplikasi, dan dikirim juga lewat email dan/atau Telegram sesuai pilihan user. Card yang lewat tenggat diberi tanda merah. |

## 5. User story
1. Saya bisa daftar, login, logout, atau masuk dengan akun demo.
2. Saya bisa membuat, mengganti nama, dan menghapus Board.
3. Saya bisa menambah, mengganti nama, mengurutkan, dan menghapus List di Board.
4. Saya bisa menambah, mengedit, dan menghapus Card, lalu menggesernya antar List dan mengubah urutannya. Posisinya tersimpan.
5. Saya bisa memecah Card menjadi Checklist, mencentang item, dan melihat progresnya di Card.
6. Saya bisa melampirkan file (gambar, PDF, dokumen, maks 5 MB) ke Card dan mengunduhnya lagi.
7. Saya bisa memberi tenggat dan memilih pengingat, lalu menerima pengingat di lonceng aplikasi, email, dan Telegram.
8. Saya bisa menyambungkan akun Telegram dengan menekan "Start" di bot Taskify sekali, lalu memilih kanal pengingat di Pengaturan.
9. Saya hanya bisa melihat Board milik saya sendiri.

## 6. Fitur dan prioritas
| Prioritas | Fitur |
|---|---|
| P0 | Auth (daftar, login, logout, akun demo) |
| P0 | CRUD Board |
| P0 | CRUD List, default To Do / Doing / Review / Done, urutan List |
| P0 | CRUD Card, drag and drop antar List, urutan tersimpan |
| P0 | Checklist di Card (tambah, centang, hapus item, progres) |
| P0 | Due date + tanda lewat tenggat |
| P1 | Lonceng notifikasi di aplikasi (daftar pengingat, tanda belum dibaca) |
| P1 | Pengingat tenggat lewat email dan Telegram bot (n8n) |
| P1 | Lampiran file di Card |
| P1 | Prioritas dan pencarian Card |
| P2 | Realtime, tema kedua, label warna |

## 7. Halaman
1. Landing (hero Liquid Glass) dengan tombol "Coba Akun Demo".
2. Masuk / Daftar.
3. Daftar Board.
4. Isi Board: List berjajar horizontal, tombol "+ Card" per List dan "+ List" di ujung kanan.
5. Modal Card: detail, Checklist, lampiran, tenggat + pengingat, pindah List, hapus.
6. Pengaturan Notifikasi: pilih kanal (email, Telegram) dan sambungkan bot Telegram.
7. Panel lonceng di navbar: daftar pengingat terbaru.

## 8. Kebutuhan teknis
- Frontend: React + Vite + Tailwind, dnd-kit (Card dan List bisa digeser).
- Backend: Express sebagai Vercel Functions. Database PostgreSQL (Neon/Supabase).
- Penyimpanan lampiran: Vercel Blob atau Supabase Storage (paket gratis), batas 5 MB per file.
- Pengingat: n8n tiap hari 07:00 WIB memanggil `POST /api/cron/reminders`. API membuat baris di `notifications` (untuk lonceng) dan mengembalikan daftar yang perlu dikirim; n8n mengirim lewat Gmail dan node Telegram.
- Telegram: satu bot (@TaskifyBot, dibuat via BotFather). User klik link `t.me/TaskifyBot?start=<token>`; webhook bot `POST /api/telegram/webhook` menyimpan `telegram_chat_id` ke user.
- Tabel: `users`, `boards`, `lists (board_id, name, position)`, `cards (list_id, title, description, priority, due_at, remind, position)`, `checklist_items (card_id, text, done, position)`, `attachments (card_id, file_name, size, mime, url)`, `notifications (user_id, card_id, message, read_at)`. Kolom tambahan di `users`: `notify_email`, `notify_telegram`, `telegram_chat_id`.
- Endpoint inti: `/api/auth/*`, `/api/boards`, `/api/boards/:id/lists`, `/api/lists/:id`, `/api/lists/:id/cards`, `/api/cards/:id`, `/api/cards/:id/checklist`, `/api/checklist/:id`, `/api/cards/:id/attachments`, `/api/attachments/:id`, `/api/notifications`, `/api/me/notify`, `/api/telegram/link`, `/api/telegram/webhook`, `/api/cron/reset-demo`, `/api/cron/reminders`, `/api/health`.

## 9. Ukuran sukses
- Recruiter bisa login demo, memindahkan Card, dan mencentang Checklist dalam kurang dari 1 menit.
- Halaman Board terbuka kurang dari 2 detik setelah function aktif.
- Tidak ada bug P0 saat rilis (diuji Jarvis).

## 10. Risiko
- Ruang lingkup bertambah (List dinamis, Checklist, lampiran, email). Mitigasi: lampiran dan email pengingat P1, dikerjakan setelah P0 stabil.
- Lampiran disalahgunakan di akun demo. Mitigasi: batas 5 MB, tipe file dibatasi, lampiran demo ikut dihapus saat reset harian.
- Email pengingat masuk spam. Mitigasi: pakai layanan email (Resend/Gmail) dan teks sederhana.
- Token bot Telegram bocor. Mitigasi: simpan sebagai env/credential, webhook diverifikasi dengan secret token.
- Request pertama lambat (serverless dingin). Mitigasi: skeleton loading.
- Drag and drop di HP kurang nyaman. Mitigasi: pindah List juga bisa lewat modal Card.

## 11. Tahapan
1. David: PRD v0.2 (dokumen ini).
2. Eva: prototype diperbarui (design/taskify-prototype.html).
3. Davie: skema DB dan API. Nexon: halaman, drag and drop, modal Card.
4. Jarvis: test plan dan pengujian.
5. Andrew: deploy Vercel, database, storage, bot Telegram, job pengingat dan reset demo.
