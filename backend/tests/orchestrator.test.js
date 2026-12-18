import { describe, it, expect } from 'vitest';
import { optimizeLine } from '../src/engine/costEngine.js';

describe('Cost Engine — Orchestrator (no double-counting)', () => {
  const models = [
    { name: 'gpt-4o', tier: 'frontier', inputPricePerM: 2.5, outputPricePerM: 10.0, cacheReadMultiplier: 0.5, batchMultiplier: 0.5 },
    { name: 'gpt-4.1-nano', tier: 'small', inputPricePerM: 0.1, outputPricePerM: 0.4, cacheReadMultiplier: 0.5, batchMultiplier: 0.5 },
  ];

  const line = {
    currentModel: 'gpt-4o',
    requestsPerMonth: 10000,
    avgInputTokens: 1000,
    avgOutputTokens: 500,
    qualityRequirement: 'cheapest that works',
    cachedPrefixShare: 0.5,
    batchEligibleShare: 0.4,
  };

  it('applies levers in order without double-counting', () => {
    const result = optimizeLine(line, models, {
      easyShare: 0.3,
      committedDiscount: 0.2,
    });

    // Current cost on gpt-4o = 75
    // 1. Downgrade -> gpt-4.1-nano: 10M*0.1 + 5M*0.4 = 1 + 2 = 3
    // 2. Caching on nano: cached prefix 5M tokens * 0.5 * 0.1 = 0.25 read vs 0.5 full -> saves 0.25
    //    Wait — caching savings = full 0.5 - cached 0.25 = 0.25... recompute:
    //    cachedTokens = 10000 * 1000 * 0.5 = 5M; full = 5M/1e6*0.1 = 0.5; cached = 0.5*0.5=0.25; saving=0.25
    //    post-caching cost = 3 - 0.25 = 2.75
    // 3. Batch on 0.4 of 2.75 = 1.1; batch multiplier 0.5 -> saves 0.55
    //    post-batch = 2.75 - 0.55 = 2.2
    // 4. Routing: 0.3 of requests -> smallest model (already nano, same model) -> 0 savings
    //    post-routing = 2.2
    // 5. Committed: 20% of 2.2 = 0.44
    //    post-committed = 1.76
    // Total savings = 75 - 1.76 = 73.24
    expect(result.currentCost).toBeCloseTo(75, 5);
    expect(result.optimizedCost).toBeCloseTo(1.76, 5);
    expect(result.totalSavings).toBeCloseTo(73.24, 5);

    // The key anti-double-counting assertion:
    // Caching savings must be computed on the DOWNGRADED model's prices (nano), not gpt-4o.
    // If double-counted, caching on gpt-4o would be 5M*0.5*2.5*0.5 = 3.125 instead of 0.25
    expect(result.leverContributions.caching).toBeCloseTo(0.25, 5);
  });
});