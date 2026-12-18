import { describe, it, expect } from 'vitest';
import { parseIntakeResponse } from '../src/engine/intakeParser.js';

describe('LLM Intake — Response Parser & Validator', () => {
  const validJson = JSON.stringify({
    lines: [
      {
        provider: 'openai',
        model: 'gpt-6.3-astra',
        requestsPerMonth: 10000,
        avgInputTokens: 1000,
        avgOutputTokens: 500,
        taskType: 'chat',
        qualityRequirement: 'good enough',
        cachedPrefixShare: 0.5,
        batchEligibleShare: 0.4,
      },
    ],
  });

  it('parses valid JSON into workload lines', () => {
    const result = parseIntakeResponse(validJson);
    expect(result.ok).toBe(true);
    expect(result.lines).toHaveLength(1);
    expect(result.lines[0].model).toBe('gpt-6.3-astra');
  });

  it('rejects malformed JSON and returns an error', () => {
    const result = parseIntakeResponse('not json at all');
    expect(result.ok).toBe(false);
    expect(result.error).toBeTruthy();
  });

  it('rejects JSON whose line fails schema validation', () => {
    const bad = JSON.stringify({
      lines: [
        {
          provider: 'openai',
          model: 'gpt-6.3-astra',
          requestsPerMonth: -5,
          avgInputTokens: 1000,
          avgOutputTokens: 500,
          taskType: 'chat',
          qualityRequirement: 'good enough',
          cachedPrefixShare: 0.5,
          batchEligibleShare: 0.4,
        },
      ],
    });
    const result = parseIntakeResponse(bad);
    expect(result.ok).toBe(false);
    expect(result.error).toBeTruthy();
  });
});