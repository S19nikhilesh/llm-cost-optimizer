import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { createApp, resetRateLimiter } from '../src/app.js';
import { resetDailyCap, incrementDailyCount } from '../src/engine/dailyCap.js';

describe('POST /api/intake', () => {
  beforeEach(() => {
    resetRateLimiter();
    resetDailyCap();
  });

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

  it('returns 429 when daily LLM call cap is reached', async () => {
    for (let i = 0; i < 500; i++) incrementDailyCount();
    const app = createApp();
    const res = await request(app).post('/api/intake').send({ text: 'hello' });
    expect(res.status).toBe(429);
    expect(res.body.error).toMatch(/daily/i);
  });
});