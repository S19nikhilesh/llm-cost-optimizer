import { useEffect, useState } from 'react';
import WorkloadLineForm from '../components/WorkloadLineForm';
import PlainEnglishIntake from '../components/PlainEnglishIntake';
import Layout from '../components/Layout';
import { getModels, postOptimize } from '../lib/api';
import { loadWorkload, saveWorkload } from '../lib/storage';
import { useNavigate } from 'react-router-dom';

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
  const navigate = useNavigate();
  const [calculating, setCalculating] = useState(false);
  const [calcError, setCalcError] = useState(null);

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

  const updateLine = (index, fieldOrObj, value) => {
    setLines(
      lines.map((line, i) => {
        if (i !== index) return line;

        const updated =
          typeof fieldOrObj === 'object'
            ? { ...line, ...fieldOrObj }
            : { ...line, [fieldOrObj]: value };

        if (Array.isArray(updated.inferredFields)) {
          const editedFields =
            typeof fieldOrObj === 'object' ? Object.keys(fieldOrObj) : [fieldOrObj];
          updated.inferredFields = updated.inferredFields.filter(
            (f) => !editedFields.includes(f)
          );
        }

        return updated;
      })
    );
  };

  const handleCalculate = async () => {
    if (lines.length === 0) {
      setCalcError('Add at least one line first.');
      return;
    }
    setCalculating(true);
    setCalcError(null);
    try {
      const result = await postOptimize(lines);
      if (result.ok) {
        navigate('/results', { state: { results: result, lines } });
      } else {
        setCalcError(result.error || 'Could not calculate. Check your inputs.');
      }
    } catch {
      setCalcError('Could not reach the server.');
    } finally {
      setCalculating(false);
    }
  };

  if (!lines) {
    return (
      <Layout>
        <p className="py-16 text-center text-sm text-gray-500">Loading…</p>
      </Layout>
    );
  }

  return (
    <Layout>
      <div>
        <div className="max-w-4xl mx-auto">
          <header className="mb-8">
            <h1 className="text-2xl font-extrabold text-gray-900">
              LLM Cost Optimizer
            </h1>
            <p className="text-sm text-gray-600 mt-1">
              Enter your workload to see where you can save.
            </p>
          </header>

          <PlainEnglishIntake onExtracted={(extracted) => setLines(extracted)} />

          {lines.length === 0 && (
            <p className="text-sm text-gray-500 mb-4">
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
            className="mt-4 px-4 py-2 text-sm font-semibold text-gray-900 border border-gray-900 rounded hover:bg-gray-100"
          >
            + Add line
          </button>

          <div className="mt-6">
            <button
              type="button"
              onClick={handleCalculate}
              disabled={calculating || lines.length === 0}
              className="px-5 py-2.5 text-sm font-semibold bg-gray-900 text-white rounded hover:bg-black disabled:bg-gray-200 disabled:text-gray-500 disabled:cursor-not-allowed"
            >
              {calculating ? 'Calculating…' : 'Calculate savings'}
            </button>
            {calcError && <p className="mt-2 text-sm text-red-600">{calcError}</p>}
          </div>
        </div>
      </div>
    </Layout>
  );
}