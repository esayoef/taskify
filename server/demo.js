import bcrypt from 'bcryptjs';
import { DEFAULT_LISTS } from './routes/boards.js';

export const DEMO_EMAIL = 'demo@taskify.app';

const day = (n) => new Date(Date.now() + n * 864e5).toISOString();

// Isi akun demo, sama dengan contoh di prototype. Dipakai saat login demo pertama dan reset harian.
const SEED = [
  {
    name: 'Proyek Taskify',
    cards: [
      ['To Do', 'Desain halaman login', 'Form email, password, dan tombol akun demo.', 'high', 1, ['Wireframe', true], ['Mockup terang'], ['Mockup gelap']],
      ['To Do', 'Tulis test plan', 'Skenario login, CRUD board, drag and drop.', 'low', 7],
      ['Doing', 'Endpoint /api/boards', 'GET, POST, PATCH, DELETE milik user yang login.', 'medium', 3, ['Skema', true], ['Route', true], ['Tes'], ['Dokumentasi']],
      ['Doing', 'Skema database', 'users, boards, lists, cards, checklist_items, attachments.', 'high', -1],
      ['Review', 'Prototype klik', 'Review alur bersama Bos.', 'medium', 0, ['Landing', true], ['Board', true], ['Modal', true]],
      ['Done', 'PRD v0.2', '', 'medium', null],
    ],
  },
  { name: 'Belajar', cards: [['To Do', 'Baca dokumentasi dnd-kit', '', 'low', 5]] },
];

export async function resetDemo(db) {
  let user = (await db.query('select id from users where email = $1', [DEMO_EMAIL])).rows[0];
  if (!user) {
    const hash = await bcrypt.hash(crypto.randomUUID(), 10);
    user = (await db.query(
      `insert into users (name, email, password_hash, is_demo) values ('Demo', $1, $2, true) returning id`,
      [DEMO_EMAIL, hash],
    )).rows[0];
  }
  await db.query('delete from boards where user_id = $1', [user.id]);
  await db.query('delete from notifications where user_id = $1', [user.id]);

  for (const b of SEED) {
    const board = (await db.query('insert into boards (user_id, name) values ($1, $2) returning id', [user.id, b.name])).rows[0];
    const lists = {};
    for (const [i, name] of DEFAULT_LISTS.entries()) {
      lists[name] = (await db.query(
        'insert into lists (board_id, name, position) values ($1, $2, $3) returning id', [board.id, name, i + 1],
      )).rows[0].id;
    }
    for (const [i, [list, title, desc, priority, dueIn, ...items]] of b.cards.entries()) {
      const card = (await db.query(
        `insert into cards (list_id, title, description, priority, due_at, remind_at, remind_email, position)
         values ($1, $2, $3, $4, $5, $6, false, $7) returning id`,
        [lists[list], title, desc, priority, dueIn === null ? null : day(dueIn), dueIn >= 2 ? day(dueIn - 1) : null, i + 1],
      )).rows[0];
      for (const [j, [text, done = false]] of items.entries()) {
        await db.query('insert into checklist_items (card_id, text, done, position) values ($1, $2, $3, $4)', [card.id, text, done, j + 1]);
      }
    }
  }
  return user.id;
}
