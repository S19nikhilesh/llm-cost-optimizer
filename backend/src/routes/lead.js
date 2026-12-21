import express from 'express';
import { Lead } from '../models/Lead.js';
import { rateLimiter } from '../middleware/rateLimiter.js';
import { sendReportEmail } from '../engine/email.js';

export const leadRouter = express.Router();

leadRouter.post('/', rateLimiter, async (req, res) => {
  const { email, company, role, spendBand, reportUrl, savings } = req.body || {};

  if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ ok: false, error: 'valid email is required' });
  }

  try {
    const lead = await Lead.create({ email, company, role, spendBand });

    if (reportUrl && savings) {
      await sendReportEmail({ to: email, reportUrl, savings });
    }

    return res.status(200).json({ ok: true, id: lead._id.toString() });
  } catch (err) {
    return res.status(500).json({ ok: false, error: 'failed to save lead' });
  }
});