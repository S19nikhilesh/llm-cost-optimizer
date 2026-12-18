export function calculateCurrentCost(line) {
    const inputCost = (line.requestsPerMonth * line.avgInputTokens / 1_000_000) * line.inputPricePerM;
    const outputCost = (line.requestsPerMonth * line.avgOutputTokens / 1_000_000) * line.outputPricePerM;
    return inputCost + outputCost;
}

export function calculateCachingSavings(line, pricing) {
    const cachedTokensPerRequest = line.avgInputTokens * line.cachedPrefixShare;
    const cachedTokensPerMonth = line.requestsPerMonth * cachedTokensPerRequest;
    const fullCost = (cachedTokensPerMonth / 1_000_000) * line.inputPricePerM;
    const cachedCost = fullCost * pricing.cacheReadMultiplier;
    return fullCost - cachedCost;
}

export function calculateBatchSavings(line, pricing) {
    const currentCost =
      ((line.requestsPerMonth * line.avgInputTokens) / 1_000_000) * line.inputPricePerM +
      ((line.requestsPerMonth * line.avgOutputTokens) / 1_000_000) * line.outputPricePerM;
    const batchEligibleCost = currentCost * line.batchEligibleShare;
    return batchEligibleCost * (1 - pricing.batchMultiplier);
}

export function calculateDowngradeSavings(line, models) {
    return { savings: 0, recommendedModel: line.currentModel };
}