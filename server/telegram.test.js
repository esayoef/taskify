import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import request from 'supertest';
import { createApp } from './app.js';
import { testDb } from './test-db.js';
import { runReminders } from './reminders.js';
import { webhookSecret } from './telegram.js';

process.env.JWT_SECRET = 'rahasia-tes';

let app;
let db;
let sent;
beforeAll(async () => {
  db = await testDb();
  app = createApp({ db });
});
beforeEach(async () => {
  await db.reset();
  sent = [];
  process.env.TELEGRAM_BOT_TOKEN = '123:abc';
  // Tiruan API Telegram: catat sendMessage, jawab setWebhook/getMe.
  vi.stubGlobal('fetch', vi.fn(async (url, opts) => {
    const method = url.split('/').pop();
    const body = JSON.parse(opts.body);
    if (method === 'sendMessage') sent.push(body);
    const result = method === 'getMe' ? { username: 'TaskifyTesBot' } : true;
    return { ok: true, status: 200, json: async () => ({ ok: true, result }) };
  }));
});
afterEach(() => {
  vi.unstubAllGlobals();
  delete process.env.TELEGRAM_BOT_TOKEN;
});

async function signup() {
  const agent = request.agent(app);
  await agent.post('/api/auth/register').send({ name: 'Eza', email: 'eza@contoh.com', password: 'rahasia123' });
  return agent;
}
const hook = (text, chatId = 777) =>
  request(app).post('/api/telegram/webhook').set('x-telegram-bot-api-secret-token', webhookSecret()).send({ message: { chat: { id: chatId }, text } });

describe('telegram', () => {
  it('hubungkan akun lewat /start, lalu pengingat terkirim ke Telegram', async () => {
    const agent = await signup();
    expect((await agent.get('/api/auth/me')).body.user).toMatchObject({ telegramLinked: false, telegramReady: true });
    const { url } = (await agent.post('/api/telegram/link')).body;
    expect(url).toMatch(/^https:\/\/t\.me\/TaskifyTesBot\?start=[0-9a-f]{24}$/);

    await hook(`/start ${url.split('=')[1]}`);
    expect(sent.at(-1)).toMatchObject({ chat_id: 777 });
    expect(sent.at(-1).text).toContain('sudah terhubung');
    expect((await agent.get('/api/auth/me')).body.user).toMatchObject({ telegramLinked: true, notifyTelegram: true });

    const board = (await agent.post('/api/boards').send({ name: 'Skripsi' })).body.board;
    const list = (await agent.get(`/api/boards/${board.id}`)).body.lists[0];
    const card = (await agent.post(`/api/lists/${list.id}/cards`).send({ title: 'Bab <1>' })).body.card;
    await agent.patch(`/api/cards/${card.id}`).send({ remind_at: new Date(Date.now() - 6e4).toISOString(), remind_email: false, remind_telegram: true });
    const r = await runReminders(db);
    expect(r).toMatchObject({ due: 1, telegram: 1 });
    expect(sent.at(-1).text).toContain('Bab &lt;1&gt;');
  });

  it('token salah atau rahasia webhook salah ditolak', async () => {
    await signup();
    await hook('/start ' + 'a'.repeat(24));
    expect(sent.at(-1).text).toContain('kedaluwarsa');
    const bad = await request(app).post('/api/telegram/webhook').set('x-telegram-bot-api-secret-token', 'salah').send({});
    expect(bad.status).toBe(401);
  });

  it('akun demo tidak bisa dihubungkan, bot mati menjawab 503', async () => {
    const demo = request.agent(app);
    await demo.post('/api/auth/demo');
    expect((await demo.post('/api/telegram/link')).status).toBe(403);
    delete process.env.TELEGRAM_BOT_TOKEN;
    const agent = await signup();
    expect((await agent.post('/api/telegram/link')).status).toBe(503);
  });

  it('putuskan Telegram dan atur email', async () => {
    const agent = await signup();
    const { url } = (await agent.post('/api/telegram/link')).body;
    await hook(`/start ${url.split('=')[1]}`);
    await agent.post('/api/telegram/unlink');
    const me = (await agent.patch('/api/auth/me').send({ notifyEmail: false })).body.user;
    expect(me).toMatchObject({ telegramLinked: false, notifyTelegram: false, notifyEmail: false });
  });
});
