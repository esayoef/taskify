import { Router } from 'express';
import { randomBytes } from 'node:crypto';
import { HttpError, wrap } from '../http.js';
import { requireUser } from '../auth.js';
import { botToken, ensureBot, sendTelegram, webhookSecret } from '../telegram.js';

export const telegramRouter = Router();
// Balasan bot tidak boleh menggagalkan webhook, kalau tidak Telegram mengirim ulang update yang sama.
const reply = (chatId, text) => sendTelegram(chatId, text).catch((e) => console.error(e.message));
const appUrl = () => (process.env.APP_URL || 'https://ezaefrizal-taskify.vercel.app').replace(/\/$/, '');

// Link t.me/<bot>?start=<token>; saat pengguna menekan Start, webhook mencocokkan token dengan akunnya.
telegramRouter.post('/link', requireUser, wrap(async (req, res) => {
  if (!botToken()) throw new HttpError(503, 'Bot Telegram belum diaktifkan');
  const db = req.app.locals.db();
  const user = (await db.query('select is_demo from users where id = $1', [req.userId])).rows[0];
  if (user?.is_demo) throw new HttpError(403, 'Akun demo tidak bisa dihubungkan ke Telegram. Daftar akun dulu, gratis.');
  const token = randomBytes(12).toString('hex');
  await db.query('update users set telegram_link_token = $1 where id = $2', [token, req.userId]);
  const bot = await ensureBot(appUrl());
  res.json({ url: `https://t.me/${bot}?start=${token}`, bot });
}));

telegramRouter.post('/unlink', requireUser, wrap(async (req, res) => {
  await req.app.locals.db().query(
    'update users set telegram_chat_id = null, telegram_link_token = null, notify_telegram = false where id = $1', [req.userId]);
  res.status(204).end();
}));

telegramRouter.post('/webhook', wrap(async (req, res) => {
  if (!botToken() || req.get('x-telegram-bot-api-secret-token') !== webhookSecret()) throw new HttpError(401, 'Tidak diizinkan');
  const msg = req.body?.message;
  const chatId = msg?.chat?.id;
  const m = typeof msg?.text === 'string' && msg.text.match(/^\/start\s+([0-9a-f]{24})$/);
  if (chatId && m) {
    const r = await req.app.locals.db().query(
      `update users set telegram_chat_id = $1, telegram_link_token = null, notify_telegram = true
       where telegram_link_token = $2 returning name`, [String(chatId), m[1]]);
    await reply(chatId, r.rows[0]
      ? `Halo ${r.rows[0].name}, Telegram sudah terhubung ke Taskify. Pengingat card akan dikirim ke sini.`
      : 'Link sudah kedaluwarsa. Buka Taskify > Pengaturan notifikasi, lalu tekan Hubungkan Telegram lagi.');
  } else if (chatId) {
    await reply(chatId, `Ini bot pengingat Taskify. Hubungkan akunmu dari ${appUrl()} lewat menu Pengaturan notifikasi.`);
  }
  res.json({ ok: true });
}));
