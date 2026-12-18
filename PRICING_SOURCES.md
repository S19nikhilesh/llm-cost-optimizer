# Pricing Sources

All prices checked **2026-12-18**. Currency: USD. Prices are per 1M tokens.

Multipliers: `0.5` = 50% of standard price, `0.1` = 10% of standard input price, `1.0` = no discount.

---

## OpenAI
Source: https://developers.openai.com/api/docs/pricing — checked 2026-12-18

- gpt-6.3-astra: input $8.00 / output $40.00 — cache read 0.05× — batch 50% off
- gpt-6.2-sol: input $2.00 / output $10.00 — cache read 0.05× — batch 50% off
- gpt-6-luna: input $0.10 / output $0.50 — cache read 0.10× — batch 50% off

## Anthropic
Source: https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-18

- claude-fable-5-2: input $8.00 / output $40.00 — cache read 0.025× — batch 50% off
- claude-opus-5-5: input $4.00 / output $20.00 — cache read 0.05× — batch 50% off
- claude-haiku-5-5: input $0.10 / output $0.50 — cache read 0.10× — batch 50% off

## Google Gemini
Source: https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-18

- gemini-4-carbon: input $4.00 / output $20.00 / context caching $0.20 (0.05×) — batch 50% off
- gemini-4-neon: input $3.00 / output $15.00 / context caching $0.15 (0.05×) — batch 50% off
- gemini-4-hydrogen: input $1.50 / output $7.50 / context caching $0.075 (0.05×) — batch 50% off

Note: Gemini 4 supports implicit caching only (explicit caching not supported). Starting 2027-01-12, cache writes on Gemini 4 models cost 1.25× base input rate. Batch API = 50% cost reduction (confirmed on page).

## Mistral
Source: https://docs.mistral.ai/inference/pricing — checked 2026-12-18

Standard prices:
- glm-5-4: input $1.40 / output $4.40 — cached input $0.18 (0.1285714×) — batch 50% off
- mistral-5-flash: input $0.21 / output $0.60 — cached input $0.025 (0.1190476×) — batch 50% off
- mistral-5-nano: input $0.105 / output $0.30 — cached input $0.0125 (0.1190476×) — batch 50% off

Batch tab on the same page shows exactly half of Standard for all models, confirming
batchMultiplier = 0.5 for Mistral.

Note: regional inference endpoints add +10% (not included in baseline). Mistral Small 4
has no cached input price listed (`-`), so it is not used in the catalog. GLM-5.4 is
served through Mistral; provider is recorded as `mistral`.

## DeepSeek
Source: https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-18

- deepseek-v4-pro: input $1.32 / output $3.96 (peak) — cache hit 0.0333333× ($0.044) — no batch discount (multiplier 1.0)
- deepseek-flash: input $0.30 / output $1.20 (peak) — cache hit 0.02× ($0.006) — no batch discount (multiplier 1.0)

Note: Peak-hour prices used as the conservative baseline. Off-peak pricing is 50% lower. DeepSeek does not list a Batch API discount.

## Groq
Source: https://console.groq.com/docs/models — checked 2026-12-18

- openai/gpt-oss-120b: input $0.33 / output $0.71 / cached input $0.17 (0.5×) — batch 50% off
- qwen/qwen3.8-27b: input $0.80 / output $4.00 — no cached price (1.0×) — no batch discount (1.0×)
- openai/gpt-oss-20b: input $0.17 / output $0.36 / cached input $0.09 (0.5×) — batch 50% off

Note: Groq's batch discount does not stack with its prompt caching discount. Qwen is a preview model.