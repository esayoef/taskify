import { beforeAll, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import { createApp } from './app.js';
import { testDb } from './test-db.js';

process.env.JWT_SECRET = 'rahasia-tes';
process.env.CRON_SECRET = 'cron-tes';

let app;
let db;
beforeAll(async () => {
  db = await testDb();
  app = createApp({ db });
});
beforeEach(() => db.reset());

async function signup(email = 'eza@contoh.com') {
  const agent = request.agent(app);
  const res = await agent.post('/api/auth/register').send({ name: 'Eza', email, password: 'rahasia123' });
  expect(res.status).toBe(201);
  return agent;
}

describe('auth', () => {
  it('daftar, cek sesi, keluar', async () => {
    const agent = await signup();
    expect((await agent.get('/api/auth/me')).body.user).toMatchObject({ name: 'Eza', email: 'eza@contoh.com', isDemo: false });
    expect((await agent.post('/api/auth/logout')).status).toBe(204);
    expect((await agent.get('/api/auth/me')).status).toBe(401);
  });

  it('cookie sesi httpOnly', async () => {
    const res = await request(app).post('/api/auth/register').send({ name: 'Eza', email: 'a@b.co', password: 'rahasia123' });
    expect(res.headers['set-cookie'][0]).toMatch(/tk_session=.*HttpOnly/);
  });

  it('menolak email ganda dan password pendek', async () => {
    await signup();
    const dup = await request(app).post('/api/auth/register').send({ name: 'X', email: 'EZA@contoh.com', password: 'rahasia123' });
    expect(dup.status).toBe(409);
    const short = await request(app).post('/api/auth/register').send({ name: 'X', email: 'x@y.co', password: '123' });
    expect(short.status).toBe(400);
  });

  it('masuk dengan password benar, tolak yang salah', async () => {
    await signup();
    expect((await request(app).post('/api/auth/login').send({ email: 'eza@contoh.com', password: 'salah' })).status).toBe(401);
    const ok = await request(app).post('/api/auth/login').send({ email: 'eza@contoh.com', password: 'rahasia123' });
    expect(ok.status).toBe(200);
  });

  it('akun demo langsung berisi board contoh', async () => {
    const agent = request.agent(app);
    const res = await agent.post('/api/auth/demo');
    expect(res.body.user.isDemo).toBe(true);
    const boards = (await agent.get('/api/boards')).body.boards;
    expect(boards.map((b) => b.name)).toEqual(['Proyek Taskify', 'Belajar']);
    expect(boards[0].card_count).toBe(6);
    expect(boards[0].lists.map((l) => l.card_count)).toEqual([2, 2, 1, 1]);
    const detail = (await agent.get(`/api/boards/${boards[0].id}`)).body;
    expect(detail.lists.map((l) => l.name)).toEqual(['To Do', 'Doing', 'Review', 'Done']);
    expect(detail.cards).toHaveLength(6);
    expect(detail.cards.find((c) => c.title === 'Prototype klik')).toMatchObject({ checklist_total: 3, checklist_done: 3 });
  });

  it('akun demo tidak bisa masuk lewat form password', async () => {
    await request(app).post('/api/auth/demo');
    expect((await request(app).post('/api/auth/login').send({ email: 'demo@taskify.app', password: 'apa saja' })).status).toBe(401);
  });

  it('endpoint data butuh login', async () => {
    expect((await request(app).get('/api/boards')).status).toBe(401);
  });
});

describe('board, list, card, checklist', () => {
  it('alur lengkap: buat board, tambah card, pindah list, centang checklist', async () => {
    const agent = await signup();
    const board = (await agent.post('/api/boards').send({ name: 'Skripsi' })).body.board;
    let detail = (await agent.get(`/api/boards/${board.id}`)).body;
    const [todo, doing] = detail.lists;
    expect(detail.lists).toHaveLength(4);

    const card = (await agent.post(`/api/lists/${todo.id}/cards`).send({ title: 'Bab 1' })).body.card;
    const moved = await agent.patch(`/api/cards/${card.id}`).send({ list_id: doing.id, priority: 'high', due_at: '2026-10-20T00:00:00Z' });
    expect(moved.status).toBe(200);
    expect(Number(moved.body.card.list_id)).toBe(Number(doing.id));

    const item = (await agent.post(`/api/cards/${card.id}/checklist`).send({ text: 'Latar belakang' })).body.item;
    await agent.patch(`/api/checklist/${item.id}`).send({ done: true });
    const full = (await agent.get(`/api/cards/${card.id}`)).body;
    expect(full.checklist[0]).toMatchObject({ text: 'Latar belakang', done: true });

    const list = (await agent.post(`/api/boards/${board.id}/lists`).send({ name: 'Revisi' })).body.list;
    expect(Number(list.position)).toBe(5);
    await agent.patch(`/api/lists/${list.id}`).send({ name: 'Revisi dosen', position: 1.5 });
    detail = (await agent.get(`/api/boards/${board.id}`)).body;
    expect(detail.lists.map((l) => l.name)).toEqual(['To Do', 'Revisi dosen', 'Doing', 'Review', 'Done']);

    expect((await agent.delete(`/api/boards/${board.id}`)).status).toBe(204);
    expect((await agent.get(`/api/boards/${board.id}`)).status).toBe(404);
  });

  it('tidak bisa membaca atau mengubah data user lain', async () => {
    const a = await signup('a@contoh.com');
    const b = await signup('b@contoh.com');
    const board = (await a.post('/api/boards').send({ name: 'Rahasia' })).body.board;
    const list = (await a.get(`/api/boards/${board.id}`)).body.lists[0];
    const card = (await a.post(`/api/lists/${list.id}/cards`).send({ title: 'Punya A' })).body.card;

    expect((await b.get(`/api/boards/${board.id}`)).status).toBe(404);
    expect((await b.patch(`/api/cards/${card.id}`).send({ title: 'Diubah B' })).status).toBe(404);
    expect((await b.post(`/api/lists/${list.id}/cards`).send({ title: 'Sisipan' })).status).toBe(404);
    expect((await b.get('/api/boards')).body.boards).toEqual([]);
  });

  it('card tidak bisa dipindah ke list board lain', async () => {
    const agent = await signup();
    const b1 = (await agent.post('/api/boards').send({ name: 'Satu' })).body.board;
    const b2 = (await agent.post('/api/boards').send({ name: 'Dua' })).body.board;
    const l1 = (await agent.get(`/api/boards/${b1.id}`)).body.lists[0];
    const l2 = (await agent.get(`/api/boards/${b2.id}`)).body.lists[0];
    const card = (await agent.post(`/api/lists/${l1.id}/cards`).send({ title: 'X' })).body.card;
    expect((await agent.patch(`/api/cards/${card.id}`).send({ list_id: l2.id })).status).toBe(400);
  });

  it('validasi input', async () => {
    const agent = await signup();
    expect((await agent.post('/api/boards').send({ name: '  ' })).status).toBe(400);
    const board = (await agent.post('/api/boards').send({ name: 'B' })).body.board;
    const list = (await agent.get(`/api/boards/${board.id}`)).body.lists[0];
    const card = (await agent.post(`/api/lists/${list.id}/cards`).send({ title: 'C' })).body.card;
    expect((await agent.patch(`/api/cards/${card.id}`).send({ priority: 'darurat' })).status).toBe(400);
    expect((await agent.patch(`/api/cards/${card.id}`).send({ due_at: 'besok' })).status).toBe(400);
    expect((await agent.get('/api/boards/abc')).status).toBe(404);
  });
});

describe('cron', () => {
  it('reset demo butuh CRON_SECRET', async () => {
    expect((await request(app).post('/api/cron/reset-demo')).status).toBe(401);
    const ok = await request(app).post('/api/cron/reset-demo').set('Authorization', 'Bearer cron-tes');
    expect(ok.status).toBe(200);
  });

  it('reset demo mengembalikan isi board', async () => {
    const agent = request.agent(app);
    await agent.post('/api/auth/demo');
    const boards = (await agent.get('/api/boards')).body.boards;
    await agent.delete(`/api/boards/${boards[0].id}`);
    await request(app).post('/api/cron/reset-demo').set('Authorization', 'Bearer cron-tes');
    expect((await agent.get('/api/boards')).body.boards).toHaveLength(2);
  });
});
