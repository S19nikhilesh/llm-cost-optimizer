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

describe('POST /api/lead', () => {
  it('rejects invalid email', async () => {
    const app = createApp();
    const res = await request(app).post('/api/lead').send({ email: 'not-an-email' });
    expect(res.status).toBe(400);
    expect(res.body.ok).toBe(false);
  });

  it('stores a valid lead and returns ok', async () => {
    const app = createApp();
    const res = await request(app).post('/api/lead').send({
      email: 'test@example.com',
      company: 'Acme',
      role: 'CTO',
      spendBand: '$1k-$10k',
    });
    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
    expect(res.body.id).toBeTruthy();
  });
});