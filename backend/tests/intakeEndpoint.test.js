import { describe, it, expect, vi } from 'vitest';
import { extractWorkload } from '../src/engine/groqClient.js';

describe('Groq Client — extractWorkload', () => {
  it('sends the prompt and returns parsed lines on success', async () => {
    const fakeGroqResponse = JSON.stringify({
      lines: [
        {
          provider: 'openai',
          model: 'gpt-6.3-astra',
          requestsPerMonth: 10000,
          avgInputTokens: 500,
          avgOutputTokens: 200,
          taskType: 'chat',
          qualityRequirement: 'good enough',
          cachedPrefixShare: 0.5,
          batchEligibleShare: 0.2,
        },
      ],
    });

    const fakeClient = {
      chat: {
        completions: {
          create: vi.fn().mockResolvedValue({
            choices: [{ message: { content: fakeGroqResponse } }],
          }),
        },
      },
    };

    const result = await extractWorkload('user text', fakeClient);
    expect(result.ok).toBe(true);
    expect(result.lines).toHaveLength(1);
    expect(fakeClient.chat.completions.create).toHaveBeenCalledOnce();
  });

  it('returns ok:false when the Groq call throws', async () => {
    const fakeClient = {
      chat: {
        completions: {
          create: vi.fn().mockRejectedValue(new Error('rate limited')),
        },
      },
    };
    const result = await extractWorkload('user text', fakeClient);
    expect(result.ok).toBe(false);
    expect(result.error).toMatch(/rate limited/i);
  });
});