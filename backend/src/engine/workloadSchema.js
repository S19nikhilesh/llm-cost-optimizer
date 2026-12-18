import { MODELS } from '../data/pricing.js';

const VALID_TASK_TYPES = [
  'chat',
  'classification/extraction',
  'summarisation',
  'code generation',
  'RAG/Q&A',
  'agentic/multi-step',
];

const VALID_QUALITY_REQUIREMENTS = [
  'must stay frontier',
  'good enough',
  'cheapest that works',
];

export function validateWorkloadLine(line) {
  const errors = [];

  if (!line || typeof line !== 'object') {
    return { valid: false, errors: ['Workload line must be an object'] };
  }

  const model = MODELS.find(
    (m) => m.provider === line.provider && m.name === line.model
  );
  if (!model) {
    errors.push(`Unknown model: ${line.provider}/${line.model}`);
  }

  if (!Number.isFinite(line.requestsPerMonth) || line.requestsPerMonth <= 0) {
    errors.push('requestsPerMonth must be a positive number');
  }
  if (!Number.isFinite(line.avgInputTokens) || line.avgInputTokens <= 0) {
    errors.push('avgInputTokens must be a positive number');
  }
  if (!Number.isFinite(line.avgOutputTokens) || line.avgOutputTokens <= 0) {
    errors.push('avgOutputTokens must be a positive number');
  }

  if (!VALID_TASK_TYPES.includes(line.taskType)) {
    errors.push(`Invalid taskType: ${line.taskType}`);
  }

  if (!VALID_QUALITY_REQUIREMENTS.includes(line.qualityRequirement)) {
    errors.push(`Invalid qualityRequirement: ${line.qualityRequirement}`);
  }

  if (
    !Number.isFinite(line.cachedPrefixShare) ||
    line.cachedPrefixShare < 0 ||
    line.cachedPrefixShare > 1
  ) {
    errors.push('cachedPrefixShare must be between 0 and 1');
  }

  if (
    !Number.isFinite(line.batchEligibleShare) ||
    line.batchEligibleShare < 0 ||
    line.batchEligibleShare > 1
  ) {
    errors.push('batchEligibleShare must be between 0 and 1');
  }

  return { valid: errors.length === 0, errors };
}