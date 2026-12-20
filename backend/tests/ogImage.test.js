import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createApp } from '../src/app.js';

let mongoServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

describe('GET /api/og-image/:id', () => {
  it('returns an SVG image with the savings figure', async () => {
    const app = createApp();
    const post = await request(app).post('/api/report').send({
      results: {
        totalCurrentCost: 480,
        totalOptimizedCost: 7.18,
        totalSavings: 472.82,
        annualSavings: 5673.89,
        lines: [],
      },
    });
    const res = await request(app).get(`/api/og-image/${post.body.id}`);
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toMatch(/svg/i);
    expect(res.body.toString()).toContain('$5,673.89');
  });
});