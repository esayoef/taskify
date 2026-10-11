import { useEffect, useMemo, useRef, useState } from 'react';
import {
  DndContext, DragOverlay, KeyboardSensor, PointerSensor, closestCorners, useDroppable, useSensor, useSensors,
} from '@dnd-kit/core';
import { SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { api } from '../lib/api.js';
import { navigate } from '../lib/router.js';
import { LIST_COLORS, PRIORITY, between, dueInfo, remindLabel } from '../lib/format.js';
import { Bell, Check, Clip } from '../components/Icons.jsx';
import { useToast } from '../components/Toast.jsx';
import { NameModal } from './NameModal.jsx';
import { CardModal } from './CardModal.jsx';

const cardKey = (id) => `card-${id}`;
const listKey = (id) => `list-${id}`;
const sortCards = (cards) => [...cards].sort((a, b) => a.position - b.position || a.id - b.id);

function CardTile({ card, done, overlay, onOpen }) {
  const d = dueInfo(card.due_at, done);
  const n = card.checklist_total;
  const k = card.checklist_done;
  return (
    <button className={`tcard${overlay ? ' overlay' : ''}`} type="button" onClick={onOpen}>
      <h4>{card.title}</h4>
      {card.description && <p>{card.description}</p>}
      <div className="tags">
        <span className={`pill ${PRIORITY[card.priority]}`}>{PRIORITY[card.priority]}</span>
        {d && <span className={`due ${d.cls}`}>{d.label}</span>}
        {card.remind_at && !card.reminded_at && <span className="meta-i" title="Pengingat"><Bell />{remindLabel(card.remind_at)}</span>}
        {n > 0 && <span className={`meta-i${k === n ? ' ok' : ''}`}><Check />{k}/{n}</span>}
        {card.attachment_count > 0 && <span className="meta-i"><Clip />{card.attachment_count}</span>}
      </div>
      {n > 0 && <div className="prog"><span style={{ width: `${(k / n) * 100}%` }} /></div>}
    </button>
  );
}

function SortableCard({ card, done, onOpen }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: cardKey(card.id) });
  return (
    <div ref={setNodeRef} style={{ transform: CSS.Transform.toString(transform), transition }}
      className={isDragging ? 'tcard-wrap ghost' : 'tcard-wrap'} {...attributes} {...listeners}>
      <CardTile card={card} done={done} onOpen={onOpen} />
    </div>
  );
}

function Column({ list, color, cards, done, filtered, onAdd, onEdit, onOpen }) {
  const { setNodeRef, isOver } = useDroppable({ id: listKey(list.id) });
  return (
    <section ref={setNodeRef} className={`col panel${isOver ? ' drop' : ''}`} aria-label={`List ${list.name}`}>
      <div className="col-h">
        <h3><span className="dot" style={{ background: color }} />{list.name}</h3>
        <span style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
          <span className="count">{cards.length}</span>
          <button className="icon-btn" type="button" aria-label={`Ubah list ${list.name}`} onClick={onEdit}>⋯</button>
        </span>
      </div>
      <SortableContext items={cards.map((c) => cardKey(c.id))} strategy={verticalListSortingStrategy}>
        {cards.length ? cards.map((c) => <SortableCard key={c.id} card={c} done={done} onOpen={() => onOpen(c)} />)
          : <div className="empty">{filtered ? 'Tidak ada card yang cocok' : 'Belum ada card. Seret ke sini atau tambah baru.'}</div>}
      </SortableContext>
      <button className="add" type="button" onClick={onAdd}>+ Card</button>
    </section>
  );
}

export function Board({ id, user }) {
  const [data, setData] = useState(null);
  const [err, setErr] = useState('');
  const [q, setQ] = useState('');
  const [active, setActive] = useState(null);
  const [modal, setModal] = useState(null); // { type: 'card', card?, listId } | { type: 'list', list? }
  const fromList = useRef(null);
  const toast = useToast();

  const load = () => api(`/boards/${id}`).then(setData).catch((e) => setErr(e.message));
  useEffect(() => { load(); }, [id]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const lastListId = data?.lists.at(-1)?.id;
  const byList = useMemo(() => {
    const map = {};
    if (!data) return map;
    const needle = q.trim().toLowerCase();
    for (const l of data.lists) map[l.id] = [];
    for (const c of sortCards(data.cards)) {
      if (needle && !`${c.title} ${c.description}`.toLowerCase().includes(needle)) continue;
      map[c.list_id]?.push(c);
    }
    return map;
  }, [data, q]);

  if (err) return <div className="page-head"><div><div className="crumb"><a onClick={() => navigate('/boards')}>Board saya</a><span>/</span></div><h2>Board tidak ditemukan</h2><p>{err}</p></div></div>;
  if (!data) return <><div className="page-head"><div><h2>Memuat board...</h2></div></div><div className="cols" style={{ gridTemplateColumns: 'repeat(4,minmax(270px,1fr))' }}>{[0, 1, 2, 3].map((i) => <div key={i} className="sk" style={{ height: 420 }} />)}</div></>;

  const findCard = (key) => data.cards.find((c) => cardKey(c.id) === key);
  const dueSoon = data.cards.filter((c) => {
    const d = dueInfo(c.due_at, c.list_id === lastListId);
    return d && (d.cls === 'soon' || d.cls === 'late');
  }).length;

  // Saat diseret melewati list lain, card dipindah di state lokal supaya kolom tujuan langsung terbuka.
  function onDragOver({ active: a, over }) {
    if (!over) return;
    const card = findCard(a.id);
    const overCard = findCard(over.id);
    const targetList = overCard ? overCard.list_id : Number(String(over.id).replace('list-', ''));
    if (!card || !targetList || card.list_id === targetList) return;
    setData((d) => ({ ...d, cards: d.cards.map((c) => (c.id === card.id ? { ...c, list_id: targetList, position: overCard ? overCard.position - 0.001 : Number.MAX_SAFE_INTEGER } : c)) }));
  }

  async function onDragEnd({ active: a, over }) {
    setActive(null);
    const card = findCard(a.id);
    if (!over || !card) return;
    const listId = card.list_id;
    const items = sortCards(data.cards.filter((c) => c.list_id === listId));
    const oldIndex = items.findIndex((c) => c.id === card.id);
    const overCard = findCard(over.id);
    const newIndex = overCard && overCard.list_id === listId ? items.findIndex((c) => c.id === overCard.id) : items.length - 1;
    const moved = listId !== fromList.current;
    if (!moved && oldIndex === newIndex) return;
    const order = arrayMove(items, oldIndex, newIndex);
    const at = order.findIndex((c) => c.id === card.id);
    const position = between(order[at - 1]?.position, order[at + 1]?.position);
    setData((d) => ({ ...d, cards: d.cards.map((c) => (c.id === card.id ? { ...c, position } : c)) }));
    try {
      await api(`/cards/${card.id}`, { method: 'PATCH', body: { list_id: listId, position } });
      if (moved) toast(`Dipindah ke ${data.lists.find((l) => l.id === listId)?.name}`);
    } catch (e) {
      toast(e.message);
      load();
    }
  }

  const activeCard = active && findCard(active);

  return (
    <>
      <div className="page-head">
        <div>
          <div className="crumb"><a onClick={() => navigate('/boards')}>Board saya</a><span>/</span></div>
          <h2>{data.board.name}</h2>
        </div>
        <div className="toolbar">
          {dueSoon > 0 && <span className="remind-chip"><Bell />{dueSoon} card jatuh tempo ≤ besok</span>}
          <input className="search" type="search" placeholder="Cari card..." value={q} onChange={(e) => setQ(e.target.value)} aria-label="Cari card" />
        </div>
      </div>
      <DndContext sensors={sensors} collisionDetection={closestCorners}
        onDragStart={({ active: a }) => { setActive(a.id); fromList.current = findCard(a.id)?.list_id; }}
        onDragOver={onDragOver} onDragEnd={onDragEnd} onDragCancel={() => { setActive(null); load(); }}>
        <div className="cols" style={{ gridTemplateColumns: `repeat(${data.lists.length + 1},minmax(270px,1fr))` }}>
          {data.lists.map((l, i) => (
            <Column key={l.id} list={l} color={LIST_COLORS[i % LIST_COLORS.length]} cards={byList[l.id] || []}
              done={l.id === lastListId} filtered={Boolean(q.trim())}
              onAdd={() => setModal({ type: 'card', listId: l.id })}
              onEdit={() => setModal({ type: 'list', list: l })}
              onOpen={(c) => setModal({ type: 'card', card: c, listId: c.list_id })} />
          ))}
          <button className="col add-list" type="button" onClick={() => setModal({ type: 'list' })}>+ List baru</button>
        </div>
        <DragOverlay>{activeCard ? <CardTile card={activeCard} done={activeCard.list_id === lastListId} overlay /> : null}</DragOverlay>
      </DndContext>

      {modal?.type === 'list' && (
        <NameModal
          title={modal.list ? 'Ubah list' : 'List baru'} label="Nama list" value={modal.list?.name ?? ''} placeholder="Contoh: QA"
          deleteLabel={modal.list ? 'Hapus list' : null}
          onClose={() => setModal(null)}
          onSave={async (name) => {
            if (modal.list) await api(`/lists/${modal.list.id}`, { method: 'PATCH', body: { name } });
            else await api(`/boards/${id}/lists`, { method: 'POST', body: { name } });
            toast(modal.list ? 'Nama list diubah' : 'List ditambahkan');
            load();
          }}
          onDelete={modal.list ? async () => {
            if (data.cards.some((c) => c.list_id === modal.list.id)) throw new Error('List masih berisi card. Pindahkan atau hapus card-nya dulu.');
            await api(`/lists/${modal.list.id}`, { method: 'DELETE' });
            toast('List dihapus');
            load();
          } : null}
        />
      )}
      {modal?.type === 'card' && (
        <CardModal cardId={modal.card?.id} listId={modal.listId} lists={data.lists} user={user}
          onClose={() => setModal(null)} onChanged={(msg) => { if (msg) toast(msg); load(); }} />
      )}
    </>
  );
}
