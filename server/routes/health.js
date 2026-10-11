import { Router } from 'express';
import { getPool } from '../db/pool.js';

export const healthRouter = Router();

// Dipanggil n8n tiap 15 menit. DB dicek hanya kalau DATABASE_URL tersedia.
healthRouter.get('/', async (req, res) => {
  const body = { ok: true, time: new Date().toISOString(), db: 'skipped' };
  const pool = getPool();
  if (pool) {
    try {
      await pool.query('select 1');
      body.db = 'ok';
    } catch {
      body.ok = false;
      body.db = 'error';
    }
  }
  res.status(body.ok ? 200 : 503).json(body);
});
