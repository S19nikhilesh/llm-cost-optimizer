import { describe, it, expect } from 'vitest';
import { calculateCachingSavings } from '../src/engine/costEngine.js';

describe('Cost Engine — Prompt Caching Lever', () => {
  it('calculates savings when a share of input is a repeated cached prefix', () => {
    const line = {
      requestsPerMonth: 10000,
      avgInputTokens: 1000,
      avgOutputTokens: 500,
      inputPricePerM: 2.0,
      outputPricePerM: 10.0,
      cachedPrefixShare: 0.5,
    };
    // 500 of 1000 input tokens are cached prefix
    // Uncached prefix cost: 500/1000 * 10000 * 1000 / 1e6 * 2 = 10
    // Cached prefix cost at 0.1x read price: 10 * 0.1 = 1
    // Savings = 10 - 1 = 9
    expect(calculateCachingSavings(line, { cacheReadMultiplier: 0.1 })).toBeCloseTo(9, 5);
  });
});