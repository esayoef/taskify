import { Router } from 'express';

export const healthRouter = Router();

// Dipanggil n8n tiap 15 menit. DB dicek hanya kalau sudah diatur.
healthRouter.get('/', async (req, res) => {
  const body = { ok: true, time: new Date().toISOString(), db: 'skipped' };
  if (req.app.locals.hasDb()) {
    try {
      await req.app.locals.db().query('select 1');
      body.db = 'ok';
    } catch {
      body.ok = false;
      body.db = 'error';
    }
  }
  res.status(body.ok ? 200 : 503).json(body);
});
