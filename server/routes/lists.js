import { Router } from 'express';
import { id, text, wrap } from '../http.js';
import { nextPosition, ownList, position } from '../owned.js';

export const listsRouter = Router();

listsRouter.patch('/:id', wrap(async (req, res) => {
  const db = req.app.locals.db();
  const list = await ownList(db, req.userId, id(req.params.id));
  const name = text(req.body.name, 'Nama list', { max: 60, required: false }) ?? list.name;
  const color = req.body.color === undefined ? list.color : req.body.color;
  const pos = position(req.body.position) ?? list.position;
  const r = await db.query('update lists set name = $1, color = $2, position = $3 where id = $4 returning *',
    [name, color, pos, list.id]);
  res.json({ list: r.rows[0] });
}));

listsRouter.delete('/:id', wrap(async (req, res) => {
  const db = req.app.locals.db();
  const list = await ownList(db, req.userId, id(req.params.id));
  await db.query('delete from lists where id = $1', [list.id]);
  res.status(204).end();
}));

listsRouter.post('/:id/cards', wrap(async (req, res) => {
  const db = req.app.locals.db();
  const list = await ownList(db, req.userId, id(req.params.id));
  const title = text(req.body.title, 'Judul card', { max: 120 });
  const pos = await nextPosition(db, 'cards', 'list_id', list.id);
  const r = await db.query(
    'insert into cards (list_id, title, description, position) values ($1, $2, $3, $4) returning *',
    [list.id, title, typeof req.body.description === 'string' ? req.body.description.slice(0, 2000) : '', pos],
  );
  res.status(201).json({ card: r.rows[0] });
}));
