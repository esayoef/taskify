import { Router } from 'express';
import { HttpError, id, text, wrap } from '../http.js';
import { nextPosition, ownCard, ownItem, ownList, position } from '../owned.js';

export const cardsRouter = Router();
export const checklistRouter = Router();

const PRIORITIES = ['low', 'medium', 'high'];
const REMINDS = ['none', 'day_before', 'same_day'];

cardsRouter.get('/:id', wrap(async (req, res) => {
  const db = req.app.locals.db();
  const card = await ownCard(db, req.userId, id(req.params.id));
  const checklist = (await db.query('select * from checklist_items where card_id = $1 order by position, id', [card.id])).rows;
  const attachments = (await db.query('select * from attachments where card_id = $1 order by created_at', [card.id])).rows;
  res.json({ card, checklist, attachments });
}));

// Dipakai modal Card dan drag and drop (list_id + position).
cardsRouter.patch('/:id', wrap(async (req, res) => {
  const db = req.app.locals.db();
  const card = await ownCard(db, req.userId, id(req.params.id));
  const b = req.body;
  let listId = card.list_id;
  if (b.list_id !== undefined) {
    const target = await ownList(db, req.userId, id(b.list_id));
    if (Number(target.board_id) !== Number(card.board_id)) throw new HttpError(400, 'Card hanya bisa dipindah di board yang sama');
    listId = target.id;
  }
  if (b.priority !== undefined && !PRIORITIES.includes(b.priority)) throw new HttpError(400, 'Prioritas tidak valid');
  if (b.remind !== undefined && !REMINDS.includes(b.remind)) throw new HttpError(400, 'Pengingat tidak valid');
  let dueAt = card.due_at;
  if (b.due_at !== undefined) {
    dueAt = b.due_at === null ? null : new Date(b.due_at);
    if (dueAt && Number.isNaN(dueAt.getTime())) throw new HttpError(400, 'Tanggal tenggat tidak valid');
  }
  let remindAt = card.remind_at;
  if (b.remind_at !== undefined) {
    remindAt = b.remind_at === null ? null : new Date(b.remind_at);
    if (remindAt && Number.isNaN(remindAt.getTime())) throw new HttpError(400, 'Waktu pengingat tidak valid');
  }
  const remindBell = b.remind_bell === undefined ? card.remind_bell : Boolean(b.remind_bell);
  const remindEmail = b.remind_email === undefined ? card.remind_email : Boolean(b.remind_email);
  const remindTelegram = b.remind_telegram === undefined ? card.remind_telegram : Boolean(b.remind_telegram);
  // Jam pengingat diubah: kirim ulang pada jam yang baru.
  const changed = b.remind_at !== undefined && (remindAt?.getTime() ?? null) !== (card.remind_at ? new Date(card.remind_at).getTime() : null);
  const remindedAt = changed ? null : card.reminded_at;
  const pos = position(b.position) ?? (listId !== card.list_id ? await nextPosition(db, 'cards', 'list_id', listId) : card.position);
  const r = await db.query(
    `update cards set list_id = $1, title = $2, description = $3, priority = $4, due_at = $5, remind = $6,
       position = $7, remind_at = $9, remind_bell = $10, remind_email = $11, reminded_at = $12, remind_telegram = $13, updated_at = now()
     where id = $8 returning *`,
    [
      listId,
      text(b.title, 'Judul card', { max: 120, required: false }) ?? card.title,
      typeof b.description === 'string' ? b.description.slice(0, 2000) : card.description,
      b.priority ?? card.priority,
      dueAt,
      b.remind ?? card.remind,
      pos,
      card.id,
      remindAt,
      remindBell,
      remindEmail,
      remindedAt,
      remindTelegram,
    ],
  );
  res.json({ card: r.rows[0] });
}));

cardsRouter.delete('/:id', wrap(async (req, res) => {
  const db = req.app.locals.db();
  const card = await ownCard(db, req.userId, id(req.params.id));
  await db.query('delete from cards where id = $1', [card.id]);
  res.status(204).end();
}));

cardsRouter.post('/:id/checklist', wrap(async (req, res) => {
  const db = req.app.locals.db();
  const card = await ownCard(db, req.userId, id(req.params.id));
  const pos = await nextPosition(db, 'checklist_items', 'card_id', card.id);
  const r = await db.query('insert into checklist_items (card_id, text, position) values ($1, $2, $3) returning *',
    [card.id, text(req.body.text, 'Item checklist', { max: 200 }), pos]);
  res.status(201).json({ item: r.rows[0] });
}));

checklistRouter.patch('/:id', wrap(async (req, res) => {
  const db = req.app.locals.db();
  const item = await ownItem(db, req.userId, id(req.params.id));
  const done = req.body.done === undefined ? item.done : Boolean(req.body.done);
  const r = await db.query('update checklist_items set text = $1, done = $2, position = $3 where id = $4 returning *', [
    text(req.body.text, 'Item checklist', { max: 200, required: false }) ?? item.text,
    done,
    position(req.body.position) ?? item.position,
    item.id,
  ]);
  res.json({ item: r.rows[0] });
}));

checklistRouter.delete('/:id', wrap(async (req, res) => {
  const db = req.app.locals.db();
  const item = await ownItem(db, req.userId, id(req.params.id));
  await db.query('delete from checklist_items where id = $1', [item.id]);
  res.status(204).end();
}));
