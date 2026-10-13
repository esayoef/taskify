import { beforeAll, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import { createApp } from './app.js';
import { testDb } from './test-db.js';
import { runReminders } from './reminders.js';

process.env.JWT_SECRET = 'rahasia-tes';
process.env.CRON_SECRET = 'cron-tes';

let app;
let db;
beforeAll(async () => {
  db = await testDb();
  app = createApp({ db });
});
beforeEach(() => db.reset());

async function cardFor(email = 'eza@contoh.com') {
  const agent = request.agent(app);
  await agent.post('/api/auth/register').send({ name: 'Eza', email, password: 'rahasia123' });
  const board = (await agent.post('/api/boards').send({ name: 'Skripsi' })).body.board;
  const list = (await agent.get(`/api/boards/${board.id}`)).body.lists[0];
  const card = (await agent.post(`/api/lists/${list.id}/cards`).send({ title: 'Bab 1' })).body.card;
  return { agent, card, board };
}
const ago = (min) => new Date(Date.now() - min * 6e4).toISOString();
const later = (min) => new Date(Date.now() + min * 6e4).toISOString();

describe('pengingat', () => {
  it('menyimpan jam, lonceng, dan email di card', async () => {
    const { agent, card } = await cardFor();
    const at = later(60);
    const res = await agent.patch(`/api/cards/${card.id}`).send({ remind_at: at, remind_bell: true, remind_email: false });
    expect(res.status).toBe(200);
    expect(new Date(res.body.card.remind_at).toISOString()).toBe(at);
    expect(res.body.card).toMatchObject({ remind_bell: true, remind_email: false, reminded_at: null });
    expect((await agent.patch(`/api/cards/${card.id}`).send({ remind_at: 'besok' })).status).toBe(400);
  });

  it('lonceng muncul saat jamnya tiba, sekali saja', async () => {
    const { agent, card, board } = await cardFor();
    await agent.patch(`/api/cards/${card.id}`).send({ remind_at: later(60) });
    const first = (await agent.get('/api/notifications')).body;
    expect(first).toMatchObject({ notifications: [], unread: 0 });
    expect(first.next_at).toBeTruthy();

    await agent.patch(`/api/cards/${card.id}`).send({ remind_at: ago(1) });
    let r = (await agent.get('/api/notifications')).body;
    expect(r.unread).toBe(1);
    expect(r.notifications[0]).toMatchObject({ card_id: card.id, board_id: board.id });
    expect(r.notifications[0].message).toContain('Bab 1');
    expect((await agent.get('/api/notifications')).body.notifications).toHaveLength(1);

    await agent.post('/api/notifications/read-all');
    expect((await agent.get('/api/notifications')).body.unread).toBe(0);
  });

  it('email dikirim lewat cron, lonceng bisa dimatikan', async () => {
    const { agent, card } = await cardFor();
    await agent.patch(`/api/cards/${card.id}`).send({ remind_at: ago(1), remind_bell: false, remind_email: true });
    const sent = [];
    const r = await runReminders(db, { send: async (m) => { sent.push(m); return true; } });
    expect(r).toEqual({ due: 1, bell: 0, email: 1, telegram: 0 });
    expect(sent[0]).toMatchObject({ to: 'eza@contoh.com', subject: 'Pengingat: Bab 1' });
    expect((await agent.get('/api/notifications')).body.unread).toBe(0);
    expect((await runReminders(db, { send: async () => true })).due).toBe(0);
  });

  it('mengubah jam mengaktifkan pengingat lagi', async () => {
    const { agent, card } = await cardFor();
    await agent.patch(`/api/cards/${card.id}`).send({ remind_at: ago(5) });
    await runReminders(db, { send: async () => true });
    await agent.patch(`/api/cards/${card.id}`).send({ title: 'Bab 1 revisi' });
    expect((await runReminders(db, { send: async () => true })).due).toBe(0);
    await agent.patch(`/api/cards/${card.id}`).send({ remind_at: ago(1) });
    expect((await runReminders(db, { send: async () => true })).due).toBe(1);
  });

  it('pengingat user lain tidak ikut terkirim saat lonceng dibuka', async () => {
    const a = await cardFor('a@contoh.com');
    const b = await cardFor('b@contoh.com');
    await b.agent.patch(`/api/cards/${b.card.id}`).send({ remind_at: ago(1) });
    expect((await a.agent.get('/api/notifications')).body.unread).toBe(0);
    expect((await b.agent.get('/api/notifications')).body.unread).toBe(1);
  });

  it('endpoint cron butuh CRON_SECRET', async () => {
    expect((await request(app).post('/api/cron/reminders')).status).toBe(401);
    const ok = await request(app).post('/api/cron/reminders').set('authorization', 'Bearer cron-tes');
    expect(ok.body).toEqual({ ok: true, due: 0, bell: 0, email: 0, telegram: 0 });
  });
});
