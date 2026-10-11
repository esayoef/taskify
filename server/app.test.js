import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from './app.js';

describe('API dasar', () => {
  it('GET /api/health menjawab ok tanpa database', async () => {
    const res = await request(createApp()).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ ok: true, db: 'skipped' });
  });

  it('endpoint yang tidak ada menjawab 404 JSON', async () => {
    const res = await request(createApp()).get('/api/tidak-ada');
    expect(res.status).toBe(404);
    expect(res.body.error).toBeTruthy();
  });
});
