import { describe, it, expect } from 'vitest';
import { calculateCurrentCost } from '../src/engine/costEngine.js';

describe('Cost Engine — Current Cost', () => {
  it('calculates monthly cost for a single workload line', () => {
    const line = {
      requestsPerMonth: 10000,
      avgInputTokens: 1000,
      avgOutputTokens: 500,
      inputPricePerM: 2.0,
      outputPricePerM: 10.0,
    };
    expect(calculateCurrentCost(line)).toBe(70);
  });
});