import { describe, it, expect } from 'vitest';
import { validateWorkloadLine } from '../src/engine/workloadSchema.js';

describe('Workload Schema Validation', () => {
  const validLine = {
    provider: 'openai',
    model: 'gpt-6.3-astra',
    requestsPerMonth: 10000,
    avgInputTokens: 1000,
    avgOutputTokens: 500,
    taskType: 'chat',
    qualityRequirement: 'good enough',
    cachedPrefixShare: 0.5,
    batchEligibleShare: 0.4,
  };

  it('accepts a valid workload line', () => {
    const result = validateWorkloadLine(validLine);
    expect(result.valid).toBe(true);
    expect(result.errors).toEqual([]);
  });

  it('rejects a line with unknown model', () => {
    const result = validateWorkloadLine({ ...validLine, model: 'not-a-model' });
    expect(result.valid).toBe(false);
    expect(result.errors.length).toBeGreaterThan(0);
  });

  it('rejects negative requestsPerMonth', () => {
    const result = validateWorkloadLine({ ...validLine, requestsPerMonth: -1 });
    expect(result.valid).toBe(false);
  });
});