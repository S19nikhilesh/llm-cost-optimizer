# Model Tiers

Checked 2026-12-21. Prices and provider sources are in PRICING_SOURCES.md.

## How the engine uses tiers
The engine assigns **one tier per model and applies it to every task type**. `taskType` is collected and validated but does not yet change the recommendation. This is a known MVP limitation.

| Quality requirement | Tiers considered |
|---|---|
| must stay frontier | frontier |
| good enough | mid, small |
| cheapest that works | frontier, mid, small |

## Tiers per task type (current behaviour: identical for all six)
Task types: chat, classification/extraction, summarisation, code generation, RAG/Q&A, agentic/multi-step.

| Model | Tier | Source | Basis |
|---|---|---|---|
| openai/gpt-6.3-astra | frontier | https://artificialanalysis.ai/models | Intelligence Index 61 |
| anthropic/claude-fable-5-2 | frontier | https://artificialanalysis.ai/models | Intelligence Index 62 |
| google/gemini-4-carbon | frontier | https://ai.google.dev/gemini-api/docs/pricing | Judgment |
| mistral/zai-glm-5-4 | frontier | https://docs.mistral.ai/inference/pricing | Judgment |
| deepseek/deepseek-v4-pro | frontier | https://api-docs.deepseek.com/quick_start/pricing/ | Judgment: DeepSeek's larger model |
| groq/openai/gpt-oss-120b | frontier | https://console.groq.com/docs/models | Judgment: largest gpt-oss in the catalog |
| openai/gpt-6.2-sol | mid | https://developers.openai.com/api/docs/pricing | Provider line-up position |
| anthropic/claude-opus-5-5 | mid | https://platform.claude.com/docs/en/about-claude/pricing | Judgment: priced below Fable |
| google/gemini-4-neon | mid | https://artificialanalysis.ai/models | Judgment, see below |
| mistral/mistral-5-flash | mid | https://docs.mistral.ai/inference/pricing | Provider line-up position |
| groq/qwen/qwen3.8-27b | mid | https://console.groq.com/docs/models | Preview model |
| openai/gpt-6-luna | small | https://developers.openai.com/api/docs/pricing | Smallest in line-up |
| anthropic/claude-haiku-5-5 | small | https://platform.claude.com/docs/en/about-claude/pricing | Smallest in line-up |
| google/gemini-4-hydrogen | small | https://ai.google.dev/gemini-api/docs/pricing | Smallest in catalog |
| mistral/mistral-5-nano | small | https://docs.mistral.ai/inference/pricing | Smallest in line-up |
| deepseek/deepseek-flash | small | https://api-docs.deepseek.com/quick_start/pricing/ | DeepSeek's smaller model |
| groq/openai/gpt-oss-20b | small | https://console.groq.com/docs/models | Smallest in catalog |

## Where judgment was used (and where it is weak)
- Pricing pages show line-up and price, not task quality. Rows marked "Judgment" are not benchmark-backed.
- Gemini 4 Neon scores above several models on the Intelligence Index (59) but is labelled mid because the catalog orders Google by price.
- gpt-oss-120b as "frontier" is generous. It can be recommended to a user who asked to stay frontier, so this placement should be revisited first.
- DeepSeek lists no mid-tier model, so the catalog has 17 models.

## Next step
Per-task tiers, each backed by a task benchmark (coding, extraction, agentic).