import express from 'express';
import OpenAI from 'openai';
import { extractWorkload } from './engine/groqClient.js';
import { isDailyCapReached, incrementDailyCount } from './engine/dailyCap.js';
import { Lead } from './models/Lead.js';

let rateLimitStore = new Map();

export function resetRateLimiter() {
  rateLimitStore = new Map();
}

function rateLimiter(req, res, next) {
  const ip = req.ip || 'unknown';
  const now = Date.now();
  const windowMs = 60 * 1000;
  const maxRequests = 10;

  const entry = rateLimitStore.get(ip) || { count: 0, windowStart: now };

  if (now - entry.windowStart > windowMs) {
    entry.count = 0;
    entry.windowStart = now;
  }

  entry.count += 1;
  rateLimitStore.set(ip, entry);

  if (entry.count > maxRequests) {
    return res.status(429).json({
      ok: false,
      error: 'Rate limit exceeded. Try again in a minute.',
      lines: [],
    });
  }

  next();
}

export function createApp() {
  const app = express();
  app.use(express.json());

  app.post('/api/intake', rateLimiter, async (req, res) => {
    const { text } = req.body || {};

    if (typeof text !== 'string' || text.trim().length === 0) {
      return res.status(400).json({ ok: false, error: 'text is required', lines: [] });
    }

    if (text.length > 2000) {
      return res.status(400).json({ ok: false, error: 'text exceeds 2000 characters', lines: [] });
    }

    if (isDailyCapReached()) {
      return res.status(429).json({
        ok: false,
        error: 'Daily LLM call cap reached. Try again tomorrow.',
        lines: [],
      });
    }

    const client = new OpenAI({
      baseURL: process.env.GROQ_BASE_URL,
      apiKey: process.env.GROQ_API_KEY,
    });

    const result = await extractWorkload(text, client);
    incrementDailyCount();
    return res.status(result.ok ? 200 : 502).json(result);
  });

  app.post('/api/lead', rateLimiter, async (req, res) => {
    const { email, company, role, spendBand } = req.body || {};

    if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ ok: false, error: 'valid email is required' });
    }

    try {
      const lead = await Lead.create({ email, company, role, spendBand });
      return res.status(200).json({ ok: true, id: lead._id.toString() });
    } catch (err) {
      return res.status(500).json({ ok: false, error: 'failed to save lead' });
    }
  });
  
  return app;
}