import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';

describe('POST /api/optimize', () => {
    const validLine = {
        provider: 'openai',
        model: 'gpt-6-luna',
        requestsPerMonth: 10000,
        avgInputTokens: 1000,
        avgOutputTokens: 500,
        taskType: 'chat',
        qualityRequirement: 'cheapest that works',
        cachedPrefixShare: 0.5,
        batchEligibleShare: 0.4,
      };

  it('returns totals and per-line breakdown for valid lines', async () => {
    const app = createApp();
    const res = await request(app)
      .post('/api/optimize')
      .send({ lines: [validLine] });
    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
    expect(res.body.totalCurrentCost).toBeCloseTo(3.5, 2);
    expect(res.body.totalSavings).toBeGreaterThan(0);
    expect(res.body.lines).toHaveLength(1);
  });

  it('returns 400 when no lines are provided', async () => {
    const app = createApp();
    const res = await request(app).post('/api/optimize').send({ lines: [] });
    expect(res.status).toBe(400);
    expect(res.body.ok).toBe(false);
  });
});