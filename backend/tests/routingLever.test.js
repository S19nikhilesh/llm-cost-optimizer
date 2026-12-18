import { describe, it, expect } from 'vitest';
import { calculateRoutingSavings } from '../src/engine/costEngine.js';

describe('Cost Engine — Routing Lever', () => {
  const models = [
    { name: 'gpt-4o', tier: 'frontier', inputPricePerM: 2.5, outputPricePerM: 10.0 },
    { name: 'gpt-4.1-nano', tier: 'small', inputPricePerM: 0.1, outputPricePerM: 0.4 },
  ];

  const line = {
    currentModel: 'gpt-4o',
    requestsPerMonth: 10000,
    avgInputTokens: 1000,
    avgOutputTokens: 500,
  };

  it('routes a share of easy requests to the smallest model and returns savings', () => {
    // Current cost: 75
    // easyShare = 0.3 -> 3000 requests routed to gpt-4.1-nano
    // nano cost for 3000: (3000*1000/1e6*0.1) + (3000*500/1e6*0.4) = 0.3 + 0.6 = 0.9
    // same 3000 on gpt-4o: (3000*1000/1e6*2.5) + (3000*500/1e6*10) = 7.5 + 15 = 22.5
    // Savings = 22.5 - 0.9 = 21.6
    const result = calculateRoutingSavings(line, models, { easyShare: 0.3 });
    expect(result.savings).toBeCloseTo(21.6, 5);
    expect(result.routedModel).toBe('gpt-4.1-nano');
  });
});