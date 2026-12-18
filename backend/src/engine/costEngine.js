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
    const currentModel = models.find((m) => m.name === line.currentModel);
    if (!currentModel) {
      throw new Error(`Unknown model: ${line.currentModel}`);
    }
  
    const currentCost =
      ((line.requestsPerMonth * line.avgInputTokens) / 1_000_000) * currentModel.inputPricePerM +
      ((line.requestsPerMonth * line.avgOutputTokens) / 1_000_000) * currentModel.outputPricePerM;
  
    // 1. Downgrade — pick the cheapest acceptable model
    const downgrade = calculateDowngradeSavings(line, models);
    const afterDowngradeModel = models.find((m) => m.name === downgrade.recommendedModel);
  
    const costOnModel = (model, line) =>
      ((line.requestsPerMonth * line.avgInputTokens) / 1_000_000) * model.inputPricePerM +
      ((line.requestsPerMonth * line.avgOutputTokens) / 1_000_000) * model.outputPricePerM;
  
    let runningCost = costOnModel(afterDowngradeModel, line);
    const leverContributions = {
      downgrade: currentCost - runningCost,
      caching: 0,
      batch: 0,
      routing: 0,
      committed: 0,
    };
  
    // 2. Caching — on the downgraded model's prices
    const caching = calculateCachingSavings(
      { ...line, inputPricePerM: afterDowngradeModel.inputPricePerM },
      { cacheReadMultiplier: afterDowngradeModel.cacheReadMultiplier }
    );
    leverContributions.caching = caching;
    runningCost -= caching;
  
    // 3. Batch — on the post-caching cost
    const batch = calculateBatchSavings(
      {
        ...line,
        inputPricePerM: afterDowngradeModel.inputPricePerM,
        outputPricePerM: afterDowngradeModel.outputPricePerM,
      },
      { batchMultiplier: afterDowngradeModel.batchMultiplier }
    );
    // Batch savings must be scaled to the post-caching cost, not recomputed on full cost
    const batchShareOfRunning = runningCost > 0 ? batch / costOnModel(afterDowngradeModel, line) : 0;
    const batchOnRunning = runningCost * batchShareOfRunning;
    leverContributions.batch = batchOnRunning;
    runningCost -= batchOnRunning;
  
    // 4. Routing — on the post-batch cost
    const routing = calculateRoutingSavings(
      { ...line, currentModel: afterDowngradeModel.name },
      models,
      { easyShare: options.easyShare }
    );
    const routingShareOfRunning = runningCost > 0 ? routing.savings / costOnModel(afterDowngradeModel, line) : 0;
    const routingOnRunning = runningCost * routingShareOfRunning;
    leverContributions.routing = routingOnRunning;
    runningCost -= routingOnRunning;
  
    // 5. Committed capacity — 20% off what remains
    const committed = calculateCommittedCapacitySavings(runningCost, {
      committedDiscount: options.committedDiscount,
    });
    leverContributions.committed = committed;
    runningCost -= committed;
  
    return {
      currentCost,
      optimizedCost: runningCost,
      totalSavings: currentCost - runningCost,
      leverContributions,
    };
  }