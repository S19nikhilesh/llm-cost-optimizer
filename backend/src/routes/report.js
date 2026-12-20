import express from 'express';
import { Report } from '../models/Report.js';

export const reportRouter = express.Router();

reportRouter.post('/', async (req, res) => {
  const { results } = req.body || {};

  if (!results || typeof results !== 'object') {
    return res.status(400).json({ ok: false, error: 'results object is required' });
  }

  try {
    const report = await Report.create({ results });
    return res.status(200).json({ ok: true, id: report._id.toString() });
  } catch (err) {
    return res.status(500).json({ ok: false, error: 'failed to save report' });
  }
});

reportRouter.get('/:id', async (req, res) => {
  try {
    const report = await Report.findById(req.params.id);
    if (!report) {
      return res.status(404).json({ ok: false, error: 'report not found' });
    }
    return res.status(200).json({ ok: true, report: report.results });
  } catch {
    return res.status(404).json({ ok: false, error: 'report not found' });
  }
});