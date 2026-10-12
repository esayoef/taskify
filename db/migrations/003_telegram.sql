-- Pengingat juga bisa dikirim ke Telegram (akun harus sudah dihubungkan ke bot).
alter table cards add column if not exists remind_telegram boolean not null default false;
