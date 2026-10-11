import pg from 'pg';

// bigint (id, count) dikembalikan sebagai number, bukan string. Aman karena id jauh di bawah 2^53.
pg.types.setTypeParser(20, Number);

let pool;

// Supabase/Neon wajib SSL, tapi sertifikat pooler-nya tidak lolos verifikasi penuh bawaan pg,
// jadi sslmode di URL diabaikan dan SSL diatur di sini. Database lokal tanpa SSL.
export function poolConfig(databaseUrl) {
  const url = new URL(databaseUrl);
  const local = ['localhost', '127.0.0.1', '::1'].includes(url.hostname);
  url.searchParams.delete('sslmode');
  return { connectionString: url.toString(), ssl: local ? false : { rejectUnauthorized: false }, max: 3 };
}

// Satu pool per instance function. null kalau DATABASE_URL belum diatur.
export function getPool() {
  if (!process.env.DATABASE_URL) return null;
  pool ??= new pg.Pool(poolConfig(process.env.DATABASE_URL));
  return pool;
}
