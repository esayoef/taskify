import { describe, it, expect } from 'vitest';
import { poolConfig } from './pool.js';

describe('poolConfig', () => {
  it('memakai SSL tanpa verifikasi penuh untuk database cloud', () => {
    const c = poolConfig('postgresql://postgres.abc:p%40ss@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres?sslmode=require');
    expect(c.ssl).toEqual({ rejectUnauthorized: false });
    expect(c.connectionString).not.toContain('sslmode');
    expect(c.connectionString).toContain('p%40ss@');
  });

  it('tanpa SSL untuk database lokal', () => {
    expect(poolConfig('postgres://u:p@localhost:5432/taskify').ssl).toBe(false);
  });
});
