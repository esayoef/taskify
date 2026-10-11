import pg from 'pg';

// bigint (id, count) dikembalikan sebagai number, bukan string. Aman karena id jauh di bawah 2^53.
pg.types.setTypeParser(20, Number);

let pool;

// Satu pool per instance function. null kalau DATABASE_URL belum diatur.
export function getPool() {
  if (!process.env.DATABASE_URL) return null;
  pool ??= new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 3 });
  return pool;
}
