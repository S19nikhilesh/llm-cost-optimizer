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

const fieldClass =
  'w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:border-gray-600 focus:ring-1 focus:ring-gray-600';
const labelClass = 'block text-sm font-semibold text-gray-800 mb-1';

function InferredBadge({ line, field }) {
  const inferred =
    Array.isArray(line.inferredFields) && line.inferredFields.includes(field);
  if (!inferred) return null;
  return (
    <span className="ml-1.5 text-xs font-bold text-gray-900 bg-yellow-200 px-1.5 rounded-sm">AI</span>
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

  const numberField = (label, field) => {
    const inputId = `${field}-${index}`;
    return (
      <div>
        <label htmlFor={inputId} className={labelClass}>
          {label}
          <InferredBadge line={line} field={field} />
        </label>
        <input
          id={inputId}
          type="number"
          min="1"
          value={line[field]}
          onChange={(e) => onChange(field, Number(e.target.value))}
          className={fieldClass}
        />
      </div>
    );
  };

  const selectField = (label, field, options) => {
    const inputId = `${field}-${index}`;
    return (
      <div>
        <label htmlFor={inputId} className={labelClass}>
          {label}
          <InferredBadge line={line} field={field} />
        </label>
        <select
          id={inputId}
          value={line[field]}
          onChange={(e) => onChange(field, e.target.value)}
          className={fieldClass}
        >
          {options.map((o) => (
            <option key={o} value={o}>{o}</option>
          ))}
        </select>
      </div>
    );
  };

  const shareField = (label, field) => {
    const inputId = `${field}-${index}`;
    return (
      <div>
        <label htmlFor={inputId} className={labelClass}>
          {label}: {Math.round((line[field] || 0) * 100)}%
          <InferredBadge line={line} field={field} />
        </label>
        <input
          id={inputId}
          type="range"
          min="0"
          max="1"
          step="0.05"
          value={line[field]}
          onChange={(e) => onChange(field, Number(e.target.value))}
          className="w-full accent-gray-700"
        />
      </div>
    );
  };

  return (
    <div className="border border-gray-200 rounded-lg p-4 bg-white">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-extrabold text-gray-900">Line {index + 1}</h3>
        <button
          type="button"
          onClick={onRemove}
          className="text-sm text-gray-600 hover:text-red-600"
        >
          Remove
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor={`provider-${index}`} className={labelClass}>Provider</label>
          <select
            id={`provider-${index}`}
            value={line.provider}
            onChange={handleProviderChange}
            className={fieldClass}
          >
            {providers.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor={`model-${index}`} className={labelClass}>Model</label>
          <select
            id={`model-${index}`}
            value={line.model}
            onChange={(e) => onChange('model', e.target.value)}
            className={fieldClass}
          >
            {modelsForProvider.map((m) => (
              <option key={m.name} value={m.name}>
                {m.name} ({m.tier})
              </option>
            ))}
          </select>
        </div>

        {numberField('Requests / month', 'requestsPerMonth')}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {numberField('Avg input tokens', 'avgInputTokens')}
          {numberField('Avg output tokens', 'avgOutputTokens')}
        </div>

        {selectField('Task type', 'taskType', TASK_TYPES)}
        {selectField('Quality requirement', 'qualityRequirement', QUALITY_REQUIREMENTS)}

        {shareField('Repeated prefix share', 'cachedPrefixShare')}
        {shareField('Batch-eligible share', 'batchEligibleShare')}
      </div>
    </div>
  );
}