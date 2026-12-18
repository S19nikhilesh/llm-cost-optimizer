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
    const currentModel = models.find((m) => m.name === line.currentModel);
    if (!currentModel) {
      throw new Error(`Unknown model: ${line.currentModel}`);
    }
  
    const currentCost =
      ((line.requestsPerMonth * line.avgInputTokens) / 1_000_000) * currentModel.inputPricePerM +
      ((line.requestsPerMonth * line.avgOutputTokens) / 1_000_000) * currentModel.outputPricePerM;
  
    const allowedTiers = {
      'must stay frontier': ['frontier'],
      'good enough': ['mid', 'small'],
      'cheapest that works': ['frontier', 'mid', 'small'],
    }[line.qualityRequirement];
  
    if (!allowedTiers) {
      throw new Error(`Unknown quality requirement: ${line.qualityRequirement}`);
    }
  
    const candidates = models
      .filter((m) => allowedTiers.includes(m.tier))
      .map((m) => ({
        model: m,
        cost:
          ((line.requestsPerMonth * line.avgInputTokens) / 1_000_000) * m.inputPricePerM +
          ((line.requestsPerMonth * line.avgOutputTokens) / 1_000_000) * m.outputPricePerM,
      }))
      .sort((a, b) => a.cost - b.cost);
  
    const best = candidates[0];
    return {
      savings: currentCost - best.cost,
      recommendedModel: best.model.name,
    };
}

export function calculateRoutingSavings(line, models, options) {
    const currentModel = models.find((m) => m.name === line.currentModel);
    if (!currentModel) {
      throw new Error(`Unknown model: ${line.currentModel}`);
    }
  
    const easyRequests = line.requestsPerMonth * options.easyShare;
  
    const costFor = (model) =>
      ((easyRequests * line.avgInputTokens) / 1_000_000) * model.inputPricePerM +
      ((easyRequests * line.avgOutputTokens) / 1_000_000) * model.outputPricePerM;
  
    const smallModels = models
      .filter((m) => m.tier === 'small')
      .map((m) => ({ model: m, cost: costFor(m) }))
      .sort((a, b) => a.cost - b.cost);
  
    const best = smallModels[0];
    if (!best) {
      return { savings: 0, routedModel: line.currentModel };
    }
  
    return {
      savings: costFor(currentModel) - best.cost,
      routedModel: best.model.name,
    };
}

export function calculateCommittedCapacitySavings(remainingCost, pricing) {
    return remainingCost * pricing.committedDiscount;
}

export function optimizeLine(line, models, options) {
    return {
      currentCost: 0,
      optimizedCost: 0,
      totalSavings: 0,
      leverContributions: { downgrade: 0, caching: 0, batch: 0, routing: 0, committed: 0 },
    };
}