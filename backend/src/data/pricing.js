/**
 * backend/src/data/pricing.js
 *
 * Pricing verified: 2026-12-18
 * Currency: USD
 * Prices: USD per 1 million tokens.
 *
 * Multipliers:
 * 0.5  = 50% of standard price
 * 0.1  = 10% of standard input price
 * 1.0  = no discount
 *
 * See PRICING_SOURCES.md for every source URL and date checked.
 */

export const MODELS = [
    // ==========================================
    // OPENAI
    // Source: https://developers.openai.com/api/docs/pricing
    // ==========================================
    {
      provider: 'openai',
      name: 'gpt-6.3-astra',
      tier: 'frontier',
      inputPricePerM: 8.00,
      outputPricePerM: 40.00,
      cacheReadMultiplier: 0.05,
      batchMultiplier: 0.5,
    },
    {
      provider: 'openai',
      name: 'gpt-6.2-sol',
      tier: 'mid',
      inputPricePerM: 2.00,
      outputPricePerM: 10.00,
      cacheReadMultiplier: 0.05,
      batchMultiplier: 0.5,
    },
    {
      provider: 'openai',
      name: 'gpt-6-luna',
      tier: 'small',
      inputPricePerM: 0.10,
      outputPricePerM: 0.50,
      cacheReadMultiplier: 0.10,
      batchMultiplier: 0.5,
    },
  
    // ==========================================
    // ANTHROPIC
    // Source: https://platform.claude.com/docs/en/about-claude/pricing
    // ==========================================
    {
      provider: 'anthropic',
      name: 'claude-fable-5-2',
      tier: 'frontier',
      inputPricePerM: 8.00,
      outputPricePerM: 40.00,
      cacheReadMultiplier: 0.025,
      batchMultiplier: 0.5,
    },
    {
      provider: 'anthropic',
      name: 'claude-opus-5-5',
      tier: 'mid',
      inputPricePerM: 4.00,
      outputPricePerM: 20.00,
      cacheReadMultiplier: 0.05,
      batchMultiplier: 0.5,
    },
    {
      provider: 'anthropic',
      name: 'claude-haiku-5-5',
      tier: 'small',
      inputPricePerM: 0.10,
      outputPricePerM: 0.50,
      cacheReadMultiplier: 0.10,
      batchMultiplier: 0.5,
    },
  
    // ==========================================
    // GOOGLE GEMINI
    // Source: https://ai.google.dev/gemini-api/docs/pricing
    // ==========================================
    {
      provider: 'google',
      name: 'gemini-4-carbon',
      tier: 'frontier',
      inputPricePerM: 4.00,
      outputPricePerM: 20.00,
      cacheReadMultiplier: 0.05,
      batchMultiplier: 0.5,
    },
    {
      provider: 'google',
      name: 'gemini-4-neon',
      tier: 'mid',
      inputPricePerM: 3.00,
      outputPricePerM: 15.00,
      cacheReadMultiplier: 0.05,
      batchMultiplier: 0.5,
    },
    {
      provider: 'google',
      name: 'gemini-4-hydrogen',
      tier: 'small',
      inputPricePerM: 1.50,
      outputPricePerM: 7.50,
      cacheReadMultiplier: 0.05,
      batchMultiplier: 0.5,
    },
  
    // ==========================================
    // MISTRAL
    // Source: https://docs.mistral.ai/inference/pricing
    // ==========================================
    {
      provider: 'mistral',
      name: 'zai-glm-5-4',
      tier: 'frontier',
      inputPricePerM: 1.40,
      outputPricePerM: 4.40,
      cacheReadMultiplier: 0.1285714,
      batchMultiplier: 0.5,
    },
    {
      provider: 'mistral',
      name: 'mistral-5-flash',
      tier: 'mid',
      inputPricePerM: 0.21,
      outputPricePerM: 0.60,
      cacheReadMultiplier: 0.1190476,
      batchMultiplier: 0.5,
    },
    {
      provider: 'mistral',
      name: 'mistral-5-nano',
      tier: 'small',
      inputPricePerM: 0.105,
      outputPricePerM: 0.30,
      cacheReadMultiplier: 0.1190476,
      batchMultiplier: 0.5,
    },
  
    // ==========================================
    // DEEPSEEK
    // Source: https://api-docs.deepseek.com/quick_start/pricing/
    // Peak-hour pricing used as the conservative baseline.
    // Off-peak pricing is 50% lower.
    // ==========================================
    {
      provider: 'deepseek',
      name: 'deepseek-v4-pro',
      tier: 'frontier',
      inputPricePerM: 1.32,
      outputPricePerM: 3.96,
      cacheReadMultiplier: 0.0333333,
      batchMultiplier: 1.0,
    },
    {
      provider: 'deepseek',
      name: 'deepseek-flash',
      tier: 'small',
      inputPricePerM: 0.30,
      outputPricePerM: 1.20,
      cacheReadMultiplier: 0.02,
      batchMultiplier: 1.0,
    },
  
    // ==========================================
    // GROQ
    // Source: https://console.groq.com/docs/models
    // Qwen is a preview model.
    // Groq's batch discount does not stack with its prompt caching discount.
    // ==========================================
    {
      provider: 'groq',
      name: 'openai/gpt-oss-120b',
      tier: 'frontier',
      inputPricePerM: 0.33,
      outputPricePerM: 0.71,
      cacheReadMultiplier: 0.5,
      batchMultiplier: 0.5,
    },
    {
      provider: 'groq',
      name: 'qwen/qwen3.8-27b',
      tier: 'mid',
      inputPricePerM: 0.80,
      outputPricePerM: 4.00,
      cacheReadMultiplier: 1.0,
      batchMultiplier: 1.0,
    },
    {
      provider: 'groq',
      name: 'openai/gpt-oss-20b',
      tier: 'small',
      inputPricePerM: 0.17,
      outputPricePerM: 0.36,
      cacheReadMultiplier: 0.5,
      batchMultiplier: 0.5,
    },
  ];