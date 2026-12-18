export function calculateCurrentCost(line) {
    const inputCost = (line.requestsPerMonth * line.avgInputTokens / 1_000_000) * line.inputPricePerM;
    const outputCost = (line.requestsPerMonth * line.avgOutputTokens / 1_000_000) * line.outputPricePerM;
    return inputCost + outputCost;
}

export function calculateCachingSavings(line, pricing) {
    return 0;
}