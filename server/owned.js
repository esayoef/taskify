import { HttpError } from './http.js';

// Mengambil baris hanya jika milik user yang login; selain itu 404 supaya id orang lain tidak bocor.
async function one(db, sql, params) {
  const row = (await db.query(sql, params)).rows[0];
  if (!row) throw new HttpError(404, 'Data tidak ditemukan');
  return row;
}

export const ownBoard = (db, userId, boardId) =>
  one(db, 'select * from boards where id = $1 and user_id = $2', [boardId, userId]);

export const ownList = (db, userId, listId) =>
  one(db, `select l.* from lists l join boards b on b.id = l.board_id where l.id = $1 and b.user_id = $2`, [listId, userId]);

export const ownCard = (db, userId, cardId) =>
  one(db, `select c.*, l.board_id from cards c join lists l on l.id = c.list_id join boards b on b.id = l.board_id
           where c.id = $1 and b.user_id = $2`, [cardId, userId]);

export const ownItem = (db, userId, itemId) =>
  one(db, `select i.* from checklist_items i join cards c on c.id = i.card_id join lists l on l.id = c.list_id
           join boards b on b.id = l.board_id where i.id = $1 and b.user_id = $2`, [itemId, userId]);

// Posisi baru di ujung bawah.
export async function nextPosition(db, table, parentCol, parentId) {
  const r = await db.query(`select coalesce(max(position), 0) + 1 as p from ${table} where ${parentCol} = $1`, [parentId]);
  return Number(r.rows[0].p);
}

export function position(value) {
  if (value === undefined) return undefined;
  const n = Number(value);
  if (!Number.isFinite(n)) throw new HttpError(400, 'position harus angka');
  return n;
}
