-- Jalankan sekali di Supabase > SQL Editor. Isinya 001_init.sql, 002_reminders.sql, 003_telegram.sql + pencatatan migrasi,
-- supaya npm run migrate berikutnya tidak menjalankan ulang file ini.

-- Skema awal Taskify (PRD v0.2 bagian 8).
-- position memakai double precision supaya urutan bisa disisipkan di tengah tanpa menggeser semua baris.

create table users (
  id bigint generated always as identity primary key,
  name text not null,
  email text not null unique,
  password_hash text not null,
  is_demo boolean not null default false,
  notify_email boolean not null default true,
  notify_telegram boolean not null default false,
  telegram_chat_id text,
  telegram_link_token text unique,
  created_at timestamptz not null default now()
);

create table boards (
  id bigint generated always as identity primary key,
  user_id bigint not null references users(id) on delete cascade,
  name text not null,
  color text,
  created_at timestamptz not null default now()
);
create index boards_user_idx on boards(user_id);

create table lists (
  id bigint generated always as identity primary key,
  board_id bigint not null references boards(id) on delete cascade,
  name text not null,
  color text,
  position double precision not null
);
create index lists_board_idx on lists(board_id, position);

create table cards (
  id bigint generated always as identity primary key,
  list_id bigint not null references lists(id) on delete cascade,
  title text not null,
  description text not null default '',
  priority text not null default 'medium' check (priority in ('low', 'medium', 'high')),
  due_at timestamptz,
  remind text not null default 'none' check (remind in ('none', 'day_before', 'same_day')),
  position double precision not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index cards_list_idx on cards(list_id, position);
create index cards_due_idx on cards(due_at) where due_at is not null;

create table checklist_items (
  id bigint generated always as identity primary key,
  card_id bigint not null references cards(id) on delete cascade,
  text text not null,
  done boolean not null default false,
  position double precision not null
);
create index checklist_card_idx on checklist_items(card_id, position);

create table attachments (
  id bigint generated always as identity primary key,
  card_id bigint not null references cards(id) on delete cascade,
  file_name text not null,
  size integer not null check (size <= 5 * 1024 * 1024),
  mime text not null,
  url text not null,
  created_at timestamptz not null default now()
);
create index attachments_card_idx on attachments(card_id);

create table notifications (
  id bigint generated always as identity primary key,
  user_id bigint not null references users(id) on delete cascade,
  card_id bigint references cards(id) on delete cascade,
  message text not null,
  created_at timestamptz not null default now(),
  read_at timestamptz
);
create index notifications_user_idx on notifications(user_id, created_at desc);

-- Pengingat dengan tanggal dan jam pilihan pengguna, lewat lonceng dan/atau email.
-- reminded_at diisi saat pengingat sudah dikirim, supaya tidak terkirim dua kali.
alter table cards
  add column remind_at timestamptz,
  add column remind_bell boolean not null default true,
  add column remind_email boolean not null default true,
  add column reminded_at timestamptz;
create index cards_remind_idx on cards(remind_at) where reminded_at is null;

-- Bawa pilihan lama (hari H / 1 hari sebelum) ke jam pasti; yang sudah lewat dianggap terkirim.
update cards set remind_at = case remind when 'same_day' then due_at else due_at - interval '1 day' end
  where remind <> 'none' and due_at is not null;
update cards set reminded_at = now() where remind_at <= now();

-- Pengingat juga bisa dikirim ke Telegram (akun harus sudah dihubungkan ke bot).
alter table cards add column if not exists remind_telegram boolean not null default false;

create table if not exists schema_migrations (name text primary key, run_at timestamptz not null default now());
insert into schema_migrations (name) values ('001_init.sql'), ('002_reminders.sql'), ('003_telegram.sql') on conflict do nothing;
