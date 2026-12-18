import { describe, it, expect } from 'vitest';
import { calculateDowngradeSavings } from '../src/engine/costEngine.js';

describe('Cost Engine — Model Downgrade Lever', () => {
  const models = [
    { name: 'gpt-4o', tier: 'frontier', inputPricePerM: 2.5, outputPricePerM: 10.0 },
    { name: 'gpt-4o-mini', tier: 'mid', inputPricePerM: 0.15, outputPricePerM: 0.6 },
    { name: 'gpt-4.1-nano', tier: 'small', inputPricePerM: 0.1, outputPricePerM: 0.4 },
  ];

  const line = {
    currentModel: 'gpt-4o',
    requestsPerMonth: 10000,
    avgInputTokens: 1000,
    avgOutputTokens: 500,
    qualityRequirement: 'good enough',
  };

  it('picks the cheapest model in the acceptable tier and returns savings', () => {
    // Current cost on gpt-4o: (10M input * 2.5/1M) + (5M output * 10/1M) = 25 + 50 = 75
    // 'good enough' -> allowed tiers: mid, small
    // Cheapest acceptable: gpt-4.1-nano
    //   cost: (10M * 0.1/1M) + (5M * 0.4/1M) = 1 + 2 = 3
    // Savings = 75 - 3 = 72
    const result = calculateDowngradeSavings(line, models);
    expect(result.savings).toBeCloseTo(72, 5);
    expect(result.recommendedModel).toBe('gpt-4.1-nano');
  });
});