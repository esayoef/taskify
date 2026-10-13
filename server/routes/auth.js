import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { HttpError, text, wrap } from '../http.js';
import { clearSession, requireUser, setSession } from '../auth.js';
import { resetDemo, DEMO_EMAIL } from '../demo.js';

export const authRouter = Router();
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const publicUser = (u) => ({
  id: Number(u.id), name: u.name, email: u.email, isDemo: u.is_demo,
  notifyEmail: u.notify_email, notifyTelegram: u.notify_telegram, telegramLinked: Boolean(u.telegram_chat_id),
  telegramReady: Boolean(process.env.TELEGRAM_BOT_TOKEN),
});

authRouter.post('/register', wrap(async (req, res) => {
  const db = req.app.locals.db();
  const name = text(req.body.name, 'Nama', { max: 80 });
  const email = text(req.body.email, 'Email', { max: 200 }).toLowerCase();
  if (!EMAIL.test(email)) throw new HttpError(400, 'Format email tidak valid');
  if (typeof req.body.password !== 'string' || req.body.password.length < 8) {
    throw new HttpError(400, 'Password minimal 8 karakter');
  }
  if (email === DEMO_EMAIL) throw new HttpError(409, 'Email sudah terdaftar');
  const hash = await bcrypt.hash(req.body.password, 10);
  const r = await db.query(
    `insert into users (name, email, password_hash) values ($1, $2, $3)
     on conflict (email) do nothing returning *`, [name, email, hash],
  );
  if (!r.rows[0]) throw new HttpError(409, 'Email sudah terdaftar');
  setSession(res, r.rows[0].id);
  res.status(201).json({ user: publicUser(r.rows[0]) });
}));

authRouter.post('/login', wrap(async (req, res) => {
  const db = req.app.locals.db();
  const email = String(req.body.email ?? '').trim().toLowerCase();
  const user = (await db.query('select * from users where email = $1 and not is_demo', [email])).rows[0];
  const ok = user && typeof req.body.password === 'string' && await bcrypt.compare(req.body.password, user.password_hash);
  if (!ok) throw new HttpError(401, 'Email atau password salah');
  setSession(res, user.id);
  res.json({ user: publicUser(user) });
}));

// Akun demo tidak punya password; datanya disiapkan saat pertama dipakai dan direset tiap hari.
authRouter.post('/demo', wrap(async (req, res) => {
  const db = req.app.locals.db();
  let user = (await db.query('select * from users where email = $1', [DEMO_EMAIL])).rows[0];
  if (!user) {
    await resetDemo(db);
    user = (await db.query('select * from users where email = $1', [DEMO_EMAIL])).rows[0];
  }
  setSession(res, user.id);
  res.json({ user: publicUser(user) });
}));

authRouter.post('/logout', (req, res) => {
  clearSession(res);
  res.status(204).end();
});

authRouter.get('/me', requireUser, wrap(async (req, res) => {
  const user = (await req.app.locals.db().query('select * from users where id = $1', [req.userId])).rows[0];
  if (!user) throw new HttpError(401, 'Silakan masuk dulu');
  res.json({ user: publicUser(user) });
}));

// Pengaturan notifikasi akun: email dan Telegram bisa dimatikan tanpa mengubah tiap card.
authRouter.patch('/me', requireUser, wrap(async (req, res) => {
  const b = req.body;
  const r = await req.app.locals.db().query(
    `update users set notify_email = coalesce($1, notify_email), notify_telegram = coalesce($2, notify_telegram)
     where id = $3 returning *`,
    [typeof b.notifyEmail === 'boolean' ? b.notifyEmail : null, typeof b.notifyTelegram === 'boolean' ? b.notifyTelegram : null, req.userId],
  );
  res.json({ user: publicUser(r.rows[0]) });
}));
