import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createApp, resetRateLimiter } from '../src/app.js';

let mongoServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

beforeEach(async () => {
  resetRateLimiter();
  await mongoose.connection.db.dropDatabase();
});

describe('POST /api/report and GET /api/report/:id', () => {
  const sampleResults = {
    totalCurrentCost: 480,
    totalOptimizedCost: 7.18,
    totalSavings: 472.82,
    annualSavings: 5673.89,
    lines: [],
  };

  it('creates a report and fetches it back by id', async () => {
    const app = createApp();
    const post = await request(app)
      .post('/api/report')
      .send({ results: sampleResults });
    expect(post.status).toBe(200);
    expect(post.body.ok).toBe(true);
    expect(post.body.id).toBeTruthy();

    const get = await request(app).get(`/api/report/${post.body.id}`);
    expect(get.status).toBe(200);
    expect(get.body.ok).toBe(true);
    expect(get.body.report.totalSavings).toBeCloseTo(472.82, 2);
  });

  it('returns 404 for unknown report id', async () => {
    const app = createApp();
    const get = await request(app).get('/api/report/000000000000000000000000');
    expect(get.status).toBe(404);
  });
});