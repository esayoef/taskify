// Database PostgreSQL in-memory (PGlite) dengan skema dari db/migrations, untuk tes.
import { PGlite } from '@electric-sql/pglite';
import { readdir, readFile } from 'node:fs/promises';

const dir = new URL('../db/migrations/', import.meta.url);

export async function testDb() {
  const pg = new PGlite();
  for (const f of (await readdir(dir)).filter((x) => x.endsWith('.sql')).sort()) {
    await pg.exec(await readFile(new URL(f, dir), 'utf8'));
  }
  return {
    query: (sql, params) => pg.query(sql, params),
    // Mengosongkan semua tabel di antara tes supaya PGlite cukup dibuat sekali per file.
    reset: () => pg.exec('truncate users, boards, lists, cards, checklist_items, attachments, notifications restart identity cascade'),
  };
}
