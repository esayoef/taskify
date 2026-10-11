import { useEffect, useState } from 'react';
import { api } from '../lib/api.js';
import { navigate } from '../lib/router.js';
import { useToast } from '../components/Toast.jsx';
import { NameModal } from './NameModal.jsx';
import { LIST_COLORS } from '../lib/format.js';

export function Boards({ user }) {
  const [boards, setBoards] = useState(null);
  const [err, setErr] = useState('');
  const [editing, setEditing] = useState(null); // null | 'new' | board
  const toast = useToast();

  const load = () => api('/boards').then((r) => setBoards(r.boards)).catch((e) => setErr(e.message));
  useEffect(() => { load(); }, []);

  if (err) return <div className="page-head"><div><h2>Board saya</h2><p className="err">{err}</p></div></div>;
  if (!boards) {
    return (
      <>
        <div className="page-head"><div><h2>Board saya</h2><p>Memuat board...</p></div></div>
        <div className="grid">{[0, 1, 2].map((i) => <div key={i} className="sk" style={{ height: 150 }} />)}</div>
      </>
    );
  }

  return (
    <>
      <div className="page-head">
        <div><h2>Board saya</h2><p>{boards.length} board · halo, {user.name}</p></div>
        <button className="cta plain" type="button" onClick={() => setEditing('new')}>+ Board baru</button>
      </div>
      <div className="grid">
        {boards.map((b) => (
          <div key={b.id} className="bcard panel" role="button" tabIndex={0}
            onClick={() => navigate(`/boards/${b.id}`)} onKeyDown={(e) => e.key === 'Enter' && navigate(`/boards/${b.id}`)}>
            <div className="row">
              <h3>{b.name}</h3>
              <button className="icon-btn" type="button" aria-label={`Ubah board ${b.name}`}
                onClick={(e) => { e.stopPropagation(); setEditing(b); }}>⋯</button>
            </div>
            <div className="bars">
              {b.lists.map((l, i) => (
                <span key={l.id} style={{ width: `${(l.card_count / (b.card_count || 1)) * 100}%`, background: LIST_COLORS[i % LIST_COLORS.length] }} />
              ))}
            </div>
            <div className="bmeta">
              <span>{b.lists.length} list · {b.card_count} card</span>
              <span>{b.lists.length ? b.lists[b.lists.length - 1].card_count : 0} selesai</span>
            </div>
          </div>
        ))}
        <button className="bcard panel new" type="button" onClick={() => setEditing('new')}>
          <span style={{ fontSize: 28 }}>+</span>Buat board baru
        </button>
      </div>
      {editing && (
        <NameModal
          title={editing === 'new' ? 'Board baru' : 'Ubah board'}
          label="Nama board"
          value={editing === 'new' ? '' : editing.name}
          placeholder="Contoh: Skripsi"
          deleteLabel={editing === 'new' ? null : 'Hapus board'}
          onClose={() => setEditing(null)}
          onSave={async (name) => {
            if (editing === 'new') {
              await api('/boards', { method: 'POST', body: { name } });
              toast('Board dibuat dengan List To Do, Doing, Review, Done');
            } else {
              await api(`/boards/${editing.id}`, { method: 'PATCH', body: { name } });
              toast('Nama board diubah');
            }
            load();
          }}
          onDelete={editing === 'new' ? null : async () => {
            await api(`/boards/${editing.id}`, { method: 'DELETE' });
            toast('Board dihapus');
            load();
          }}
        />
      )}
    </>
  );
}
