# Taskify: serah terima desain ke tim developer

Tanggal: 2026-10-11 · Dari: Eva (UI/UX) · Ke: David (PM), diteruskan ke tim

## Sumber kebenaran
| Apa | Lokasi |
|---|---|
| PRD v0.2 (fitur, halaman, tabel, endpoint) | `/mnt/project-files/task-board/PRD.md` |
| Prototype klik (HTML, termasuk Catatan Dev per layar) | `/mnt/project-files/task-board/design/taskify-prototype.html` · https://claude.ai/artifact/C7Zn2mAQe8U17k47RSShke |
| Prototype Figma (8 layar terang + 8 gelap, bisa di-play) | https://www.figma.com/design/37PWZLzks2xter26ur9MQF |
| Logo "Alur Node" (SVG, juga komponen di halaman Figma "Brand · Logo") | `/mnt/project-files/task-board/design/logo/d.svg` |
| Alur n8n (reset demo, health, pengingat) | `/mnt/project-files/task-board/n8n/` |
| FigJam user flow | https://www.figma.com/board/EtBrDe8zjKsVv6WRSoBprZ |

Catatan: frame Figma berupa gambar layar, bukan layer editable. Nilai pasti (warna, radius, blur, spacing, animasi) ambil dari CSS di prototype HTML (`:root` berisi semua token).

## Token visual utama
- Font: Fustat 700 (judul, logo), Inter 400/500/600 (teks).
- Biru brand `#0084FF`, CTA `rgba(0,132,255,.80)`, glow `#60B1FF` / `#319AFF`.
- Logo: gradien `#60B1FF` ke `#0066E0`, ukuran navbar 24px, favicon 16/32px.
- Gaya Liquid Glass: panel kaca blur, hover glow pada tombol (spotlight `--mx/--my`), transisi fade blur antar halaman, transisi halus saat ganti tema.
- Latar setelah login: ThreeUI ConstellationField varian connectivity-graph (npm `@designcodeio/threeui`, MIT). Halaman Masuk: landing di-blur di belakang form, orb biru tetap bergerak.

## Pembagian kerja (PRD bagian 11)
| Siapa | Pekerjaan pertama |
|---|---|
| Davie (Back End) | Skema PostgreSQL + migrasi, endpoint P0 (auth, boards, lists, cards, checklist), akun demo |
| Nexon (Front End) | Setup React + Vite + Tailwind, port token dari prototype, halaman Landing, Masuk/Daftar, Daftar Board, Isi Board (dnd-kit), Modal Card |
| Jarvis (QA) | Test plan dari PRD + prototype (alur demo kurang dari 1 menit, drag and drop, checklist, tenggat) |
| Andrew (DevOps) | Repo GitHub private, project Vercel, database Neon/Supabase, env, bot Telegram, impor alur n8n |

Urutan: P0 dulu (auth, Board, List, Card, Checklist, tenggat), lalu P1 (lonceng, email + Telegram, lampiran, prioritas, pencarian).

## Keputusan yang masih terbuka
1. Izin membuat repo GitHub private untuk Taskify (belum ada repo; aturan tim: tidak buat repo/kode tanpa izin Bos).
2. Tema: prototype sudah punya terang dan gelap dengan toggle. Usulan David: terang sebagai default, toggle gelap ikut di versi 1 karena desainnya sudah jadi.
