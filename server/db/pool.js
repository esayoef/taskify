import pg from 'pg';

let pool;

// Satu pool per instance function. null kalau DATABASE_URL belum diatur.
export function getPool() {
  if (!process.env.DATABASE_URL) return null;
  pool ??= new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 3 });
  return pool;
}
