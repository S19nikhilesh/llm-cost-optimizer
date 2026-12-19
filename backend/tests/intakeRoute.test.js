import { describe, it, expect, vi } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';

describe('POST /api/intake', () => {
  it('returns 400 when text is missing', async () => {
    const app = createApp();
    const res = await request(app).post('/api/intake').send({});
    expect(res.status).toBe(400);
    expect(res.body.ok).toBe(false);
  });

  it('returns 400 when text is too long', async () => {
    const app = createApp();
    const res = await request(app)
      .post('/api/intake')
      .send({ text: 'a'.repeat(2001) });
    expect(res.status).toBe(400);
    expect(res.body.ok).toBe(false);
  });
});