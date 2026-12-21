import { MODELS } from '../data/pricing.js';
import { parseIntakeResponse } from './intakeParser.js';

function buildPrompt(text) {
  const modelList = MODELS.map(
    (m) => `${m.provider}/${m.name} (${m.tier})`
  ).join('\n');

  return `You are a workload extraction assistant. Given a user's plain-English description of their LLM usage, return ONLY valid JSON matching this schema:

{
  "lines": [
    {
      "provider": "openai|anthropic|google|mistral|deepseek|groq",
      "model": "<model name from the list below>",
      "requestsPerMonth": <positive number>,
      "avgInputTokens": <positive number>,
      "avgOutputTokens": <positive number>,
      "taskType": "chat|classification/extraction|summarisation|code generation|RAG/Q&A|agentic/multi-step",
      "qualityRequirement": "must stay frontier|good enough|cheapest that works",
      "cachedPrefixShare": <number 0-1>,
      "batchEligibleShare": <number 0-1>,
      "inferredFields": ["avgInputTokens", "avgOutputTokens"]
    }
  ]
}

Available models:
${modelList}

Rules:
- Use only the exact model name without provider prefix in the model field. Put the provider separately in provider.
- Extract one line per distinct model+task mentioned.
- Use only models from the list above.
- If a value isn't mentioned, infer a reasonable default and keep it realistic.
- Return ONLY JSON, no prose.
- "inferredFields" is an array of field names that you inferred because the user did not specify them explicitly.
- If the user explicitly stated a value (e.g. "40k chats" → requestsPerMonth), do NOT include it in inferredFields.
- If you guessed a default (e.g. token counts, quality requirement), include that field name.

User description:
${text}`;
}

export async function extractWorkload(text, client) {
  try {
    const completion = await client.chat.completions.create({
      model: 'openai/gpt-oss-20b',
      messages: [{ role: 'user', content: buildPrompt(text) }],
      response_format: { type: 'json_object' },
      max_completion_tokens: 4000
    });

    const raw = completion.choices[0].message.content;
    return parseIntakeResponse(raw);
  } catch (err) {
    return { ok: false, error: err.message, lines: [] };
  }
}