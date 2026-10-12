import express from 'express';
import cookieParser from 'cookie-parser';
import { getPool } from './db/pool.js';
import { requireUser } from './auth.js';
import { healthRouter } from './routes/health.js';
import { authRouter } from './routes/auth.js';
import { boardsRouter } from './routes/boards.js';
import { listsRouter } from './routes/lists.js';
import { cardsRouter, checklistRouter } from './routes/cards.js';
import { cronRouter } from './routes/cron.js';
import { notificationsRouter } from './routes/notifications.js';
import { telegramRouter } from './routes/telegram.js';
import { HttpError } from './http.js';

// db: objek dengan query(sql, params) -> { rows }. Default pool PostgreSQL dari DATABASE_URL; tes memakai PGlite.
export function createApp({ db } = {}) {
  const app = express();
  app.locals.db = () => {
    const conn = db ?? getPool();
    if (!conn) throw new HttpError(503, 'Database belum diatur');
    return conn;
  };
  app.locals.hasDb = () => Boolean(db ?? getPool());
  app.use(express.json({ limit: '1mb' }));
  app.use(cookieParser());

  app.use('/api/health', healthRouter);
  app.use('/api/auth', authRouter);
  app.use('/api/cron', cronRouter);
  app.use('/api/telegram', telegramRouter);
  app.use('/api/boards', requireUser, boardsRouter);
  app.use('/api/lists', requireUser, listsRouter);
  app.use('/api/cards', requireUser, cardsRouter);
  app.use('/api/checklist', requireUser, checklistRouter);
  app.use('/api/notifications', requireUser, notificationsRouter);

  app.use('/api', (req, res) => res.status(404).json({ error: 'Endpoint tidak ditemukan' }));
  app.use((err, req, res, next) => {
    if (!err.expose) console.error(err);
    res.status(err.status || 500).json({ error: err.expose ? err.message : 'Terjadi kesalahan di server' });
  });
  return app;
}
