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
