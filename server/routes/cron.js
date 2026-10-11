import { Router } from 'express';
import { HttpError, wrap } from '../http.js';
import { resetDemo } from '../demo.js';
import { runReminders } from '../reminders.js';

export const cronRouter = Router();

// Dipanggil n8n dengan header Authorization: Bearer <CRON_SECRET>.
cronRouter.use((req, res, next) => {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.get('authorization') !== `Bearer ${secret}`) return next(new HttpError(401, 'Tidak diizinkan'));
  next();
});

cronRouter.post('/reset-demo', wrap(async (req, res) => {
  await resetDemo(req.app.locals.db());
  res.json({ ok: true });
}));

// Dijadwalkan tiap menit (Supabase pg_cron): kirim lonceng + email untuk pengingat yang jamnya sudah tiba.
cronRouter.post('/reminders', wrap(async (req, res) => {
  res.json({ ok: true, ...(await runReminders(req.app.locals.db())) });
}));
