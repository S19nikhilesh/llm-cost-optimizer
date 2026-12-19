import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { createApp, resetRateLimiter } from '../src/app.js';

describe('Abuse protection on /api/intake', () => {
  beforeEach(() => resetRateLimiter());

  it('returns 429 after more than 10 requests from same IP in a minute', async () => {
    const app = createApp();
    for (let i = 0; i < 10; i++) {
      await request(app).post('/api/intake').send({});
    }
    const res = await request(app).post('/api/intake').send({});
    expect(res.status).toBe(429);
  });
});