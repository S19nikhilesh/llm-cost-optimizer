import { describe, it, expect } from 'vitest';
import { calculateCommittedCapacitySavings } from '../src/engine/costEngine.js';

describe('Cost Engine — Committed Capacity Lever', () => {
  it('applies a flat 20% discount on the post-lever cost', () => {
    // Suppose after downgrade/caching/batch/routing, remaining monthly cost = 40
    // Meterline committed capacity = flat 20% off -> savings = 40 * 0.2 = 8
    const result = calculateCommittedCapacitySavings(40, { committedDiscount: 0.2 });
    expect(result).toBeCloseTo(8, 5);
  });
});