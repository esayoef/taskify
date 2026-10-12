import { Router } from 'express';
import { id, wrap } from '../http.js';
import { runReminders } from '../reminders.js';

export const notificationsRouter = Router();

// Lonceng: kirim dulu pengingat milik user yang jamnya sudah tiba, supaya tetap muncul walau cron belum jalan.
notificationsRouter.get('/', wrap(async (req, res) => {
  const db = req.app.locals.db();
  await runReminders(db, { userId: req.userId });
  const notifications = (await db.query(
    `select n.id, n.card_id, n.message, n.created_at, n.read_at, l.board_id
     from notifications n left join cards c on c.id = n.card_id left join lists l on l.id = c.list_id
     where n.user_id = $1 order by n.created_at desc, n.id desc limit 30`, [req.userId],
  )).rows;
  const unread = (await db.query('select count(*)::int as n from notifications where user_id = $1 and read_at is null', [req.userId])).rows[0].n;
  // Jam pengingat lonceng berikutnya, supaya halaman bisa mengecek tepat waktu (dan berbunyi) tanpa menunggu polling.
  const next = (await db.query(
    `select min(c.remind_at) as at from cards c join lists l on l.id = c.list_id join boards b on b.id = l.board_id
     where b.user_id = $1 and c.reminded_at is null and c.remind_bell and c.remind_at > now()`, [req.userId],
  )).rows[0].at;
  res.json({ notifications, unread, next_at: next });
}));

notificationsRouter.post('/read-all', wrap(async (req, res) => {
  await req.app.locals.db().query('update notifications set read_at = now() where user_id = $1 and read_at is null', [req.userId]);
  res.status(204).end();
}));

notificationsRouter.post('/:id/read', wrap(async (req, res) => {
  await req.app.locals.db().query('update notifications set read_at = coalesce(read_at, now()) where id = $1 and user_id = $2', [id(req.params.id), req.userId]);
  res.status(204).end();
}));
