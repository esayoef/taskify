import { useState } from 'react';
import { Modal } from '../components/Modal.jsx';

// Modal sederhana untuk membuat/mengubah nama Board atau List, dengan tombol hapus dua langkah.
export function NameModal({ title, label, value = '', placeholder, deleteLabel, onSave, onDelete, onClose }) {
  const [name, setName] = useState(value);
  const [err, setErr] = useState('');
  const [sure, setSure] = useState(false);
  const [busy, setBusy] = useState(false);

  return (
    <Modal onClose={onClose} label={title}>
      {(close) => {
        const run = async (fn) => {
          setBusy(true);
          try {
            await fn();
            close();
          } catch (e) {
            setErr(e.message);
            setBusy(false);
          }
        };
        const save = () => {
          const n = name.trim();
          if (!n) return setErr('Nama wajib diisi.');
          run(() => onSave(n));
        };
        return (
          <>
            <h3>{title}</h3>
            <div className="field"><label htmlFor="n-name">{label}</label>
              <input id="n-name" maxLength={60} value={name} placeholder={placeholder}
                onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && save()} /></div>
            {err && <p className="err" role="alert">{err}</p>}
            <div className="mfoot">
              {onDelete ? (
                <button className="btn-danger" type="button" disabled={busy}
                  onClick={() => (sure ? run(onDelete) : setSure(true))}>{sure ? 'Yakin? Klik lagi untuk hapus' : deleteLabel}</button>
              ) : <span />}
              <div>
                <button className="btn-glass" type="button" onClick={close}>Batal</button>
                <button className="cta plain" type="button" onClick={save} disabled={busy}>Simpan</button>
              </div>
            </div>
          </>
        );
      }}
    </Modal>
  );
}
