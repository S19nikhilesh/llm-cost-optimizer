import { useMemo } from 'react';

const TASK_TYPES = [
  'chat',
  'classification/extraction',
  'summarisation',
  'code generation',
  'RAG/Q&A',
  'agentic/multi-step',
];

const QUALITY_REQUIREMENTS = [
  'must stay frontier',
  'good enough',
  'cheapest that works',
];

function InferredBadge({ line, field }) {
  const inferred =
    Array.isArray(line.inferredFields) && line.inferredFields.includes(field);
  if (!inferred) return null;
  return (
    <span className="ml-1 text-[10px] text-amber-700 bg-amber-100 px-1 rounded">AI</span>
  );
}

export default function WorkloadLineForm({ line, models, index, onChange, onRemove }) {
  const providers = useMemo(
    () => [...new Set(models.map((m) => m.provider))],
    [models]
  );

  const modelsForProvider = useMemo(
    () => models.filter((m) => m.provider === line.provider),
    [models, line.provider]
  );

  const handleProviderChange = (e) => {
    const newProvider = e.target.value;
    const firstModel = models.find((m) => m.provider === newProvider);
    onChange({ provider: newProvider, model: firstModel ? firstModel.name : '' });
  };

  return (
    <div className="border border-zinc-200 rounded-lg p-4 bg-white">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-medium text-zinc-700">Line {index + 1}</h3>
        <button
          type="button"
          onClick={onRemove}
          className="text-sm text-zinc-500 hover:text-red-600"
        >
          Remove
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm text-zinc-600 mb-1">Provider</label>
          <select
            value={line.provider}
            onChange={handleProviderChange}
            className="w-full border border-zinc-300 rounded px-3 py-2 text-sm bg-white"
          >
            {providers.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm text-zinc-600 mb-1">Model</label>
          <select
            value={line.model}
            onChange={(e) => onChange('model', e.target.value)}
            className="w-full border border-zinc-300 rounded px-3 py-2 text-sm bg-white"
          >
            {modelsForProvider.map((m) => (
              <option key={m.name} value={m.name}>
                {m.name} ({m.tier})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm text-zinc-600 mb-1">
            Requests / month
            <InferredBadge line={line} field="requestsPerMonth" />
          </label>
          <input
            type="number"
            min="1"
            value={line.requestsPerMonth}
            onChange={(e) => onChange('requestsPerMonth', Number(e.target.value))}
            className="w-full border border-zinc-300 rounded px-3 py-2 text-sm"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm text-zinc-600 mb-1">
              Avg input tokens
              <InferredBadge line={line} field="avgInputTokens" />
            </label>
            <input
              type="number"
              min="1"
              value={line.avgInputTokens}
              onChange={(e) => onChange('avgInputTokens', Number(e.target.value))}
              className="w-full border border-zinc-300 rounded px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm text-zinc-600 mb-1">
              Avg output tokens
              <InferredBadge line={line} field="avgOutputTokens" />
            </label>
            <input
              type="number"
              min="1"
              value={line.avgOutputTokens}
              onChange={(e) => onChange('avgOutputTokens', Number(e.target.value))}
              className="w-full border border-zinc-300 rounded px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm text-zinc-600 mb-1">
            Task type
            <InferredBadge line={line} field="taskType" />
          </label>
          <select
            value={line.taskType}
            onChange={(e) => onChange('taskType', e.target.value)}
            className="w-full border border-zinc-300 rounded px-3 py-2 text-sm bg-white"
          >
            {TASK_TYPES.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm text-zinc-600 mb-1">
            Quality requirement
            <InferredBadge line={line} field="qualityRequirement" />
          </label>
          <select
            value={line.qualityRequirement}
            onChange={(e) => onChange('qualityRequirement', e.target.value)}
            className="w-full border border-zinc-300 rounded px-3 py-2 text-sm bg-white"
          >
            {QUALITY_REQUIREMENTS.map((q) => (
              <option key={q} value={q}>{q}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm text-zinc-600 mb-1">
            Repeated prefix share: {Math.round((line.cachedPrefixShare || 0) * 100)}%
            <InferredBadge line={line} field="cachedPrefixShare" />
          </label>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={line.cachedPrefixShare}
            onChange={(e) => onChange('cachedPrefixShare', Number(e.target.value))}
            className="w-full"
          />
        </div>

        <div>
          <label className="block text-sm text-zinc-600 mb-1">
            Batch-eligible share: {Math.round((line.batchEligibleShare || 0) * 100)}%
            <InferredBadge line={line} field="batchEligibleShare" />
          </label>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={line.batchEligibleShare}
            onChange={(e) => onChange('batchEligibleShare', Number(e.target.value))}
            className="w-full"
          />
        </div>
      </div>
    </div>
  );
}