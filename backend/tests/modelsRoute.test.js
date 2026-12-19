import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';

describe('GET /api/models', () => {
  it('returns the model catalog with provider, name, tier', async () => {
    const app = createApp();
    const res = await request(app).get('/api/models');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.models)).toBe(true);
    expect(res.body.models.length).toBeGreaterThan(0);
    const first = res.body.models[0];
    expect(first).toHaveProperty('provider');
    expect(first).toHaveProperty('name');
    expect(first).toHaveProperty('tier');
  });
});