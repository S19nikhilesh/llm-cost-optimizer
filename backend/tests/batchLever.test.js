import { describe, it, expect } from 'vitest';
import { calculateBatchSavings } from '../src/engine/costEngine.js';

describe('Cost Engine — Batch Pricing Lever', () => {
  it('calculates savings on the share of requests that can wait up to 24 hours', () => {
    const line = {
      requestsPerMonth: 10000,
      avgInputTokens: 1000,
      avgOutputTokens: 500,
      inputPricePerM: 2.0,
      outputPricePerM: 10.0,
      batchEligibleShare: 0.4,
    };
    // Current monthly cost = 70
    // 40% of requests are batch-eligible -> their cost = 70 * 0.4 = 28
    // Batch pricing is 50% off (multiplier 0.5) -> savings = 28 * 0.5 = 14
    expect(calculateBatchSavings(line, { batchMultiplier: 0.5 })).toBeCloseTo(14, 5);
  });
});