import express from 'express';
import OpenAI from 'openai';
import { extractWorkload } from '../engine/groqClient.js';
import { isDailyCapReached, incrementDailyCount } from '../engine/dailyCap.js';
import { rateLimiter } from '../middleware/rateLimiter.js';

export const intakeRouter = express.Router();

intakeRouter.post('/', rateLimiter, async (req, res) => {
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