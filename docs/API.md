# API Taskify (P0)

Semua body dan respons JSON. Sesi disimpan di cookie httpOnly `tk_session` (JWT, 7 hari). Error: `{ "error": "pesan" }`.
Data milik user lain selalu dijawab 404.

## Auth
| Method | Path | Body | Respons |
|---|---|---|---|
| POST | `/api/auth/register` | `{name, email, password}` (password ≥ 8) | 201 `{user}` + cookie |
| POST | `/api/auth/login` | `{email, password}` | `{user}` + cookie |
| POST | `/api/auth/demo` | – | `{user}` + cookie, akun demo berisi board contoh |
| POST | `/api/auth/logout` | – | 204 |
| GET | `/api/auth/me` | – | `{user}` atau 401 |

`user`: `{id, name, email, isDemo}`

## Board, List, Card, Checklist (butuh login)
| Method | Path | Body | Respons |
|---|---|---|---|
| GET | `/api/boards` | – | `{boards: [{id, name, color, card_count, lists: [{id, name, card_count}]}]}` |
| POST | `/api/boards` | `{name, color?}` | 201 `{board}`, otomatis berisi list To Do, Doing, Review, Done |
| GET | `/api/boards/:id` | – | `{board, lists, cards}`; card berisi `checklist_total`, `checklist_done`, `attachment_count` |
| PATCH | `/api/boards/:id` | `{name?, color?}` | `{board}` |
| DELETE | `/api/boards/:id` | – | 204 |
| POST | `/api/boards/:id/lists` | `{name, color?}` | 201 `{list}` di posisi paling kanan |
| PATCH | `/api/lists/:id` | `{name?, color?, position?}` | `{list}` |
| DELETE | `/api/lists/:id` | – | 204 (card di dalamnya ikut terhapus) |
| POST | `/api/lists/:id/cards` | `{title, description?}` | 201 `{card}` di posisi paling bawah |
| GET | `/api/cards/:id` | – | `{card, checklist, attachments}` |
| PATCH | `/api/cards/:id` | `{title?, description?, priority?, due_at?, remind?, list_id?, position?}` | `{card}` |
| DELETE | `/api/cards/:id` | – | 204 |
| POST | `/api/cards/:id/checklist` | `{text}` | 201 `{item}` |
| PATCH | `/api/checklist/:id` | `{text?, done?, position?}` | `{item}` |
| DELETE | `/api/checklist/:id` | – | 204 |

- `priority`: `low` · `medium` · `high`. `remind`: `none` · `day_before` · `same_day`. `due_at`: ISO 8601 atau `null`.
- Urutan memakai `position` (angka desimal). Untuk drag and drop, kirim posisi di antara dua tetangga, misalnya `(a + b) / 2`.
- Pindah card antar list hanya di board yang sama. Tanpa `position`, card ditaruh di bawah list tujuan.

## Lain-lain
| Method | Path | Catatan |
|---|---|---|
| GET | `/api/health` | `{ok, time, db}` untuk n8n |
| POST | `/api/cron/reset-demo` | Header `Authorization: Bearer <CRON_SECRET>`, mengembalikan isi akun demo |
