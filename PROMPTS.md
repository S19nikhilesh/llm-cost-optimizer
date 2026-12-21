# Prompts

The LLM is used in one place: plain-English intake. All cost math is deterministic code.

- Provider: Groq (OpenAI-compatible SDK)
- Model: `openai/gpt-oss-20b`
- Output mode: `response_format: { type: "json_object" }`
- Source: `backend/src/engine/groqClient.js`

## Full prompt
`${modelList}` is generated from the pricing catalog as `provider/name (tier)`, one per line. `${text}` is the user's description (max 2000 characters).

```text
You are a workload extraction assistant. Given a user's plain-English description of their LLM usage, return ONLY valid JSON matching this schema:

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
${text}
```

## Output validation
`intakeParser.js` rejects non-JSON, a missing or empty `lines` array, and any line that fails `workloadSchema.js` (unknown provider/model pair, non-positive numbers, unknown task type or quality value, shares outside 0–1). On failure the API returns `ok: false` and the manual form stays usable.

## Why it is written this way
- The catalog is injected so the model cannot choose from memory, and it stays in sync with pricing.
- Allowed enum values are listed literally so they match the validator.
- `inferredFields` lets the UI badge guesses, so the user reviews them before any calculation.
- The prompt is not trusted: code validates everything.

## What did not work
The model returned a provider-prefixed name (`openai/gpt-6.3-astra`) in `model`, so validation failed. Fix: an explicit rule to keep provider and model in separate fields. Groq model names that contain a slash (`openai/gpt-oss-120b`) remain a confusing case.

## Limits of this approach
JSON object mode guarantees JSON, not the schema. There is no retry or request timeout set in our code yet.