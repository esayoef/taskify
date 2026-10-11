import { Router } from 'express';
import { id, text, wrap } from '../http.js';
import { nextPosition, ownBoard } from '../owned.js';

export const DEFAULT_LISTS = ['To Do', 'Doing', 'Review', 'Done'];
export const boardsRouter = Router();

boardsRouter.get('/', wrap(async (req, res) => {
  const r = await req.app.locals.db().query(
    `select b.id, b.name, b.color, b.created_at,
       (select count(*) from cards c join lists l on l.id = c.list_id where l.board_id = b.id)::int as card_count
     from boards b where b.user_id = $1 order by b.created_at, b.id`, [req.userId],
  );
  res.json({ boards: r.rows });
}));

boardsRouter.post('/', wrap(async (req, res) => {
  const db = req.app.locals.db();
  const name = text(req.body.name, 'Nama board', { max: 80 });
  const board = (await db.query('insert into boards (user_id, name, color) values ($1, $2, $3) returning *',
    [req.userId, name, req.body.color ?? null])).rows[0];
  for (const [i, listName] of DEFAULT_LISTS.entries()) {
    await db.query('insert into lists (board_id, name, position) values ($1, $2, $3)', [board.id, listName, i + 1]);
  }
  res.status(201).json({ board });
}));

// Satu board lengkap untuk halaman Isi Board: list berurutan dan card dengan ringkasan checklist.
boardsRouter.get('/:id', wrap(async (req, res) => {
  const db = req.app.locals.db();
  const board = await ownBoard(db, req.userId, id(req.params.id));
  const lists = (await db.query('select * from lists where board_id = $1 order by position, id', [board.id])).rows;
  const cards = (await db.query(
    `select c.*,
       (select count(*) from checklist_items i where i.card_id = c.id)::int as checklist_total,
       (select count(*) from checklist_items i where i.card_id = c.id and i.done)::int as checklist_done,
       (select count(*) from attachments a where a.card_id = c.id)::int as attachment_count
     from cards c join lists l on l.id = c.list_id where l.board_id = $1 order by c.position, c.id`, [board.id],
  )).rows;
  res.json({ board, lists, cards });
}));

boardsRouter.patch('/:id', wrap(async (req, res) => {
  const db = req.app.locals.db();
  const board = await ownBoard(db, req.userId, id(req.params.id));
  const name = text(req.body.name, 'Nama board', { max: 80, required: false }) ?? board.name;
  const color = req.body.color === undefined ? board.color : req.body.color;
  const r = await db.query('update boards set name = $1, color = $2 where id = $3 returning *', [name, color, board.id]);
  res.json({ board: r.rows[0] });
}));

boardsRouter.delete('/:id', wrap(async (req, res) => {
  const db = req.app.locals.db();
  const board = await ownBoard(db, req.userId, id(req.params.id));
  await db.query('delete from boards where id = $1', [board.id]);
  res.status(204).end();
}));

boardsRouter.post('/:id/lists', wrap(async (req, res) => {
  const db = req.app.locals.db();
  const board = await ownBoard(db, req.userId, id(req.params.id));
  const name = text(req.body.name, 'Nama list', { max: 60 });
  const pos = await nextPosition(db, 'lists', 'board_id', board.id);
  const r = await db.query('insert into lists (board_id, name, color, position) values ($1, $2, $3, $4) returning *',
    [board.id, name, req.body.color ?? null, pos]);
  res.status(201).json({ list: r.rows[0] });
}));
