// Menjalankan file SQL di db/migrations berurutan, sekali per file.
import { readdir, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { getPool } from './pool.js';

const dir = fileURLToPath(new URL('../../db/migrations/', import.meta.url));
const pool = getPool();
if (!pool) {
  console.error('DATABASE_URL belum diatur.');
  process.exit(1);
}

await pool.query('create table if not exists schema_migrations (name text primary key, run_at timestamptz not null default now())');
const done = new Set((await pool.query('select name from schema_migrations')).rows.map((r) => r.name));
for (const file of (await readdir(dir)).filter((f) => f.endsWith('.sql')).sort()) {
  if (done.has(file)) continue;
  const sql = await readFile(dir + file, 'utf8');
  const client = await pool.connect();
  try {
    await client.query('begin');
    await client.query(sql);
    await client.query('insert into schema_migrations (name) values ($1)', [file]);
    await client.query('commit');
    console.log('migrasi:', file);
  } catch (e) {
    await client.query('rollback');
    throw e;
  } finally {
    client.release();
  }
}
await pool.end();
