import { useEffect, useState } from 'react';
import WorkloadLineForm from '../components/WorkloadLineForm';
import PlainEnglishIntake from '../components/PlainEnglishIntake';
import { getModels } from '../lib/api';
import { loadWorkload, saveWorkload } from '../lib/storage';

const emptyLine = (provider = 'openai', model = '') => ({
  provider,
  model,
  requestsPerMonth: 10000,
  avgInputTokens: 1000,
  avgOutputTokens: 500,
  taskType: 'chat',
  qualityRequirement: 'good enough',
  cachedPrefixShare: 0,
  batchEligibleShare: 0,
});

export default function WorkloadPage() {
  const [models, setModels] = useState([]);
  const [lines, setLines] = useState(null);

  useEffect(() => {
    getModels().then((fetched) => {
      setModels(fetched);
      const saved = loadWorkload();
      setLines(saved && saved.length > 0 ? saved : []);
    });
  }, []);


  useEffect(() => {
    if (lines) saveWorkload(lines);
  }, [lines]);

  const addLine = () => {
    const first = models[0] || { provider: 'openai', name: '' };
    setLines([...lines, emptyLine(first.provider, first.name)]);
  };

  const removeLine = (index) => {
    setLines(lines.filter((_, i) => i !== index));
  };

  const updateLine = (index, field, value) => {
    setLines(
      lines.map((line, i) =>
        i === index ? { ...line, [field]: value } : line
      )
    );
  };

  if (!lines) {
    return (
      <div className="min-h-screen bg-zinc-50 flex items-center justify-center">
        <p className="text-sm text-zinc-500">Loading…</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50">
      <div className="max-w-4xl mx-auto px-4 py-10">
        <header className="mb-8">
          <h1 className="text-2xl font-semibold text-zinc-900">
            LLM Cost Optimizer
          </h1>
          <p className="text-sm text-zinc-600 mt-1">
            Enter your workload to see where you can save.
          </p>
        </header>

        <PlainEnglishIntake onExtracted={(extracted) => setLines(extracted)} />

        {lines.length === 0 && (
        <p className="text-sm text-zinc-500 mb-4">
          No lines yet. Describe your workload above, or add one manually.
        </p>
        )}
        
        <div className="space-y-4">
          {lines.map((line, i) => (
            <WorkloadLineForm
              key={i}
              line={line}
              models={models}
              index={i}
              onChange={(field, value) => updateLine(i, field, value)}
              onRemove={() => removeLine(i)}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={addLine}
          className="mt-4 px-4 py-2 text-sm border border-zinc-300 rounded hover:bg-zinc-100"
        >
          + Add line
        </button>
      </div>
    </div>
  );
}