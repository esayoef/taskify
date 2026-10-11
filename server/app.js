import express from 'express';
import cookieParser from 'cookie-parser';
import { healthRouter } from './routes/health.js';

export function createApp() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));
  app.use(cookieParser());

  app.use('/api/health', healthRouter);

  app.use('/api', (req, res) => res.status(404).json({ error: 'Endpoint tidak ditemukan' }));
  app.use((err, req, res, next) => {
    console.error(err);
    res.status(err.status || 500).json({ error: err.expose ? err.message : 'Terjadi kesalahan di server' });
  });
  return app;
}
