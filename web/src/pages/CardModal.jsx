import { useEffect, useState } from 'react';
import { api } from '../lib/api.js';
import { PRIORITY, fromDateInput, fromDateTime, toDateInput, toTimeInput } from '../lib/format.js';
import { Modal } from '../components/Modal.jsx';
import { Bell, Mail, Send } from '../components/Icons.jsx';

// Isian pengingat. Default saat baru dinyalakan: tanggal tenggat (atau besok) jam 09.00.
function remindForm(card) {
  const fallback = card.due_at ? new Date(card.due_at) : new Date(Date.now() + 864e5);
  return {
    remindOn: Boolean(card.remind_at),
    remindDate: toDateInput(card.remind_at ?? fallback),
    remindTime: card.remind_at ? toTimeInput(card.remind_at) : '09:00',
    remindBell: card.remind_bell ?? true,
    remindEmail: card.remind_email ?? true,
    remindTelegram: card.remind_telegram ?? false,
    savedRemind: card.remind_at ? new Date(card.remind_at).toISOString() : null,
    sent: Boolean(card.reminded_at),
  };
}

// Detail card. Field utama disimpan lewat tombol Simpan; checklist langsung tersimpan saat dicentang.
export function CardModal({ cardId, listId, lists, user, onClose, onChanged }) {
  const isNew = !cardId;
  const [form, setForm] = useState(isNew ? { title: '', description: '', list_id: listId, priority: 'medium', due: '', ...remindForm({}) } : null);
  const [items, setItems] = useState([]);
  const [newItem, setNewItem] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [sure, setSure] = useState(false);
  const [dirtyChecklist, setDirtyChecklist] = useState(false);

  useEffect(() => {
    if (isNew) return;
    api(`/cards/${cardId}`).then(({ card, checklist }) => {
      setForm({ title: card.title, description: card.description, list_id: card.list_id, priority: card.priority, due: toDateInput(card.due_at), ...remindForm(card) });
      setItems(checklist);
    }).catch((e) => setErr(e.message));
  }, [cardId]);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const done = items.filter((i) => i.done).length;

  async function addItem() {
    const text = newItem.trim();
    if (!text) return;
    const { item } = await api(`/cards/${cardId}/checklist`, { method: 'POST', body: { text } });
    setItems([...items, item]);
    setNewItem('');
    setDirtyChecklist(true);
  }
  async function toggle(item) {
    setItems(items.map((i) => (i.id === item.id ? { ...i, done: !i.done } : i)));
    await api(`/checklist/${item.id}`, { method: 'PATCH', body: { done: !item.done } });
    setDirtyChecklist(true);
  }
  async function removeItem(item) {
    setItems(items.filter((i) => i.id !== item.id));
    await api(`/checklist/${item.id}`, { method: 'DELETE' });
    setDirtyChecklist(true);
  }

  const leave = (close, msg) => { if (msg || dirtyChecklist) onChanged(msg); close(); };

  return (
    <Modal onClose={onClose} label={isNew ? 'Card baru' : 'Detail card'}>
      {(close) => {
        if (!form) return <><h3>Detail card</h3>{err ? <p className="err">{err}</p> : <div className="sk" style={{ height: 300 }} />}</>;

        async function save() {
          const title = form.title.trim();
          if (!title) return setErr('Judul wajib diisi.');
          const remindAt = form.remindOn ? fromDateTime(form.remindDate, form.remindTime) : null;
          if (form.remindOn) {
            if (!remindAt) return setErr('Isi tanggal dan jam pengingat.');
            if (!form.remindBell && !form.remindEmail && !form.remindTelegram) return setErr('Pilih lonceng, email, atau Telegram.');
            if (remindAt !== form.savedRemind && new Date(remindAt) <= new Date()) return setErr('Jam pengingat sudah lewat.');
          }
          setBusy(true);
          setErr('');
          try {
            const body = { title, description: form.description.trim(), priority: form.priority, due_at: fromDateInput(form.due),
              remind_at: remindAt, remind_bell: form.remindBell, remind_email: form.remindEmail, remind_telegram: form.remindTelegram };
            if (isNew) {
              const { card } = await api(`/lists/${form.list_id}/cards`, { method: 'POST', body: { title } });
              await api(`/cards/${card.id}`, { method: 'PATCH', body });
            } else {
              await api(`/cards/${cardId}`, { method: 'PATCH', body: { ...body, list_id: form.list_id } });
            }
            leave(close, isNew ? 'Card ditambahkan' : 'Perubahan disimpan');
          } catch (e) {
            setErr(e.message);
            setBusy(false);
          }
        }
        async function remove() {
          if (!sure) return setSure(true);
          setBusy(true);
          await api(`/cards/${cardId}`, { method: 'DELETE' });
          leave(close, 'Card dihapus');
        }

        return (
          <>
            <h3>{isNew ? 'Card baru' : 'Detail card'}</h3>
            <div className="field"><label htmlFor="m-title">Judul</label>
              <input id="m-title" maxLength={120} value={form.title} onChange={set('title')} placeholder="Contoh: Desain halaman login" /></div>
            <div className="field"><label htmlFor="m-desc">Deskripsi</label>
              <textarea id="m-desc" maxLength={2000} value={form.description} onChange={set('description')} placeholder="Opsional" /></div>
            <div className="two">
              <div className="field"><label htmlFor="m-list">List</label>
                <select id="m-list" value={form.list_id} onChange={(e) => setForm({ ...form, list_id: Number(e.target.value) })}>
                  {lists.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
                </select></div>
              <div className="field"><label htmlFor="m-prio">Prioritas</label>
                <select id="m-prio" value={form.priority} onChange={set('priority')}>
                  {Object.entries(PRIORITY).map(([v, n]) => <option key={v} value={v}>{n}</option>)}
                </select></div>
              <div className="field"><label htmlFor="m-due">Tenggat</label>
                <input id="m-due" type="date" value={form.due} onChange={set('due')} /></div>
            </div>

            <div className="msec remind">
              <label className="remind-on">
                <input type="checkbox" checked={form.remindOn} onChange={(e) => setForm({ ...form, remindOn: e.target.checked })} />
                <span><b>Ingatkan saya</b><small>Pilih hari dan jam, lalu kirim lewat lonceng, email, atau Telegram.</small></span>
              </label>
              {form.remindOn && (
                <>
                  <div className="two">
                    <div className="field"><label htmlFor="m-rdate">Tanggal</label>
                      <input id="m-rdate" type="date" value={form.remindDate} onChange={set('remindDate')} /></div>
                    <div className="field"><label htmlFor="m-rtime">Jam</label>
                      <input id="m-rtime" type="time" value={form.remindTime} onChange={set('remindTime')} /></div>
                  </div>
                  <div className="via" role="group" aria-label="Kirim lewat">
                    <label className={form.remindBell ? 'on' : ''}><input type="checkbox" checked={form.remindBell}
                      onChange={(e) => setForm({ ...form, remindBell: e.target.checked })} /><Bell size={15} /> Lonceng</label>
                    <label className={form.remindEmail ? 'on' : ''}><input type="checkbox" checked={form.remindEmail}
                      onChange={(e) => setForm({ ...form, remindEmail: e.target.checked })} /><Mail size={15} /> Email</label>
                    <label className={form.remindTelegram ? 'on' : ''}><input type="checkbox" checked={form.remindTelegram}
                      onChange={(e) => setForm({ ...form, remindTelegram: e.target.checked })} /><Send size={15} /> Telegram</label>
                  </div>
                  {form.remindTelegram && !user?.telegramLinked && <p className="hint">Telegram belum tersambung. Buka lonceng di menu atas, klik Atur, lalu Hubungkan Telegram.</p>}
                  {form.sent && fromDateTime(form.remindDate, form.remindTime) === form.savedRemind && <p className="hint">Pengingat ini sudah terkirim. Ubah tanggal atau jam untuk mengirim lagi.</p>}
                </>
              )}
            </div>

            {!isNew && (
              <div className="msec">
                <div className="sec-h"><span>Checklist</span><span>{items.length ? `${done}/${items.length} selesai` : ''}</span></div>
                {items.length > 0 && <div className="prog big"><span style={{ width: `${(done / items.length) * 100}%` }} /></div>}
                <ul className="cl">
                  {items.map((i) => (
                    <li key={i.id}>
                      <label><input type="checkbox" checked={i.done} onChange={() => toggle(i)} /><span className={i.done ? 'done' : ''}>{i.text}</span></label>
                      <button className="icon-btn" type="button" aria-label={`Hapus item ${i.text}`} onClick={() => removeItem(i)}>✕</button>
                    </li>
                  ))}
                </ul>
                <div className="cl-add">
                  <input value={newItem} placeholder="Tambah item, lalu Enter" aria-label="Item checklist baru"
                    onChange={(e) => setNewItem(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addItem(); } }} />
                  <button className="btn-glass" type="button" onClick={addItem}>Tambah</button>
                </div>
              </div>
            )}
            {isNew && <p className="hint">Checklist bisa ditambahkan setelah card disimpan.</p>}

            {err && <p className="err" role="alert">{err}</p>}
            <div className="mfoot">
              {isNew ? <span /> : <button className="btn-danger" type="button" onClick={remove} disabled={busy}>{sure ? 'Yakin hapus?' : 'Hapus card'}</button>}
              <div>
                <button className="btn-glass" type="button" onClick={() => leave(close)}>Batal</button>
                <button className="cta plain" type="button" onClick={save} disabled={busy}>Simpan</button>
              </div>
            </div>
          </>
        );
      }}
    </Modal>
  );
}
