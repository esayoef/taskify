export const PRIORITY = { low: 'Rendah', medium: 'Sedang', high: 'Tinggi' };
export const LIST_COLORS = ['var(--logo)', 'var(--brand)', 'var(--mid)', 'var(--low)', 'var(--high)', '#8B6CFF'];

const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

// Label tenggat untuk card: "Hari ini", "Besok", "12 Okt", dengan kelas warna late/soon.
export function dueInfo(dueAt, done) {
  if (!dueAt) return null;
  const due = new Date(dueAt);
  const diff = Math.round((startOfDay(due) - startOfDay(new Date())) / 864e5);
  const label = diff === 0 ? 'Hari ini' : diff === 1 ? 'Besok' : due.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
  const cls = done ? '' : diff < 0 ? 'late' : diff <= 1 ? 'soon' : '';
  return { cls, label: (!done && diff < 0 ? 'Lewat · ' : '') + label };
}

// Nilai <input type="date"> dari timestamp, dan sebaliknya (jam 09:00 waktu lokal).
export const toDateInput = (v) => {
  if (!v) return '';
  const d = new Date(v);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
export const fromDateInput = (v) => (v ? new Date(`${v}T09:00:00`).toISOString() : null);

// Jam (HH:MM) waktu lokal untuk <input type="time">, dan gabungan tanggal + jam ke ISO.
export const toTimeInput = (v) => {
  if (!v) return '';
  const d = new Date(v);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
};
export const fromDateTime = (date, time) => (date && time ? new Date(`${date}T${time}:00`).toISOString() : null);

// "Sen, 12 Okt · 09.00" untuk pengingat.
export const remindLabel = (v) => {
  const d = new Date(v);
  return `${d.toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short' })} · ${d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}`;
};

// "5 mnt lalu", "2 jam lalu", "3 hari lalu" untuk daftar notifikasi.
export function ago(v) {
  const m = Math.max(0, Math.round((Date.now() - new Date(v)) / 6e4));
  if (m < 1) return 'baru saja';
  if (m < 60) return `${m} mnt lalu`;
  if (m < 1440) return `${Math.round(m / 60)} jam lalu`;
  return `${Math.round(m / 1440)} hari lalu`;
}

// Posisi di antara dua tetangga untuk drag and drop.
export function between(before, after) {
  if (before == null && after == null) return 1;
  if (before == null) return after - 1;
  if (after == null) return before + 1;
  return (before + after) / 2;
}
