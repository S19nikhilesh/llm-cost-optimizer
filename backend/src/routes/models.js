import express from 'express';
import { MODELS } from '../data/pricing.js';

export const modelsRouter = express.Router();

modelsRouter.get('/', (req, res) => {
  const models = MODELS.map((m) => ({
    provider: m.provider,
    name: m.name,
    tier: m.tier,
  }));
  res.status(200).json({ models });
});