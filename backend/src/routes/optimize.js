import express from 'express';
import { MODELS } from '../data/pricing.js';
import { validateWorkloadLine } from '../engine/workloadSchema.js';
import { optimizeLine } from '../engine/costEngine.js';

export const optimizeRouter = express.Router();

const OPTIONS = { easyShare: 0.3, committedDiscount: 0.2 };

const TRADE_OFFS = {
  frontier: 'Highest quality, most expensive',
  mid: 'Balanced quality and cost',
  small: 'Cheapest, best for simple tasks',
};

function topThreeModels(line) {
  const allowedTiers = {
    'must stay frontier': ['frontier'],
    'good enough': ['mid', 'small'],
    'cheapest that works': ['frontier', 'mid', 'small'],
  }[line.qualityRequirement] || [];

  return MODELS.filter((m) => allowedTiers.includes(m.tier))
    .map((m) => ({
      provider: m.provider,
      name: m.name,
      tier: m.tier,
      inputPricePerM: m.inputPricePerM,
      outputPricePerM: m.outputPricePerM,
      tradeOff: TRADE_OFFS[m.tier] || '',
      monthlyCost:
        ((line.requestsPerMonth * line.avgInputTokens) / 1_000_000) * m.inputPricePerM +
        ((line.requestsPerMonth * line.avgOutputTokens) / 1_000_000) * m.outputPricePerM,
    }))
    .sort((a, b) => a.monthlyCost - b.monthlyCost)
    .slice(0, 3);
}

optimizeRouter.post('/', (req, res) => {
  const { lines } = req.body || {};

  if (!Array.isArray(lines) || lines.length === 0) {
    return res.status(400).json({ ok: false, error: 'lines array is required' });
  }

  const errors = [];
  lines.forEach((line, i) => {
    const result = validateWorkloadLine(line);
    if (!result.valid) {
      errors.push(`Line ${i + 1}: ${result.errors.join('; ')}`);
    }
  });

  if (errors.length > 0) {
    return res.status(400).json({ ok: false, error: errors.join(' | ') });
  }

  const results = lines.map((line) => {
    const adapted = { ...line, currentModel: line.model };
    const optimized = optimizeLine(adapted, MODELS, OPTIONS);
    const topModels = topThreeModels(line);
    return {
      ...optimized,
      currentModel: line.model,
      recommendedModel: topModels.length > 0 ? topModels[0].name : line.model,
      topModels,
    };
  });

  const totalCurrentCost = results.reduce((sum, r) => sum + r.currentCost, 0);
  const totalOptimizedCost = results.reduce((sum, r) => sum + r.optimizedCost, 0);
  const totalSavings = results.reduce((sum, r) => sum + r.totalSavings, 0);

  return res.status(200).json({
    ok: true,
    totalCurrentCost,
    totalOptimizedCost,
    totalSavings,
    annualSavings: totalSavings * 12,
    lines: results,
  });
});