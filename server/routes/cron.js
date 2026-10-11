import { Router } from 'express';
import { HttpError, wrap } from '../http.js';
import { resetDemo } from '../demo.js';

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
