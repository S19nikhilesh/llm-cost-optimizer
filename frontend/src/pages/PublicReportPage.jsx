import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getReport } from '../lib/api';

const LEVER_LABELS = {
  downgrade: 'Model downgrade',
  caching: 'Prompt caching',
  batch: 'Batch pricing',
  routing: 'Smart routing',
  committed: 'Committed capacity',
};

function formatMoney(n) {
  return `$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export default function PublicReportPage() {
  const { id } = useParams();
  const [report, setReport] = useState(null);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (window.location.pathname.startsWith('/report-view/')) {
      window.history.replaceState(null, '', `/report/${id}`);
    }
  }, [id]);

  const handleCopy = async () => {
    const url = `${window.location.origin}/report/${id}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard may be blocked — ignore
    }
  };
  useEffect(() => {
    getReport(id)
      .then((data) => {
        if (data.ok) setReport(data.report);
        else setError('Report not found');
      })
      .catch(() => setError('Could not load report'));
  }, [id]);

  if (error) {
    return (
      <div className="min-h-screen bg-zinc-50 flex items-center justify-center">
        <p className="text-sm text-zinc-600">{error}</p>
      </div>
    );
  }

  if (!report) {
    return (
      <div className="min-h-screen bg-zinc-50 flex items-center justify-center">
        <p className="text-sm text-zinc-500">Loading…</p>
      </div>
    );
  }

  const leverTotals = (report.lines || []).reduce(
    (acc, line) => {
      Object.entries(line.leverContributions || {}).forEach(([k, v]) => {
        acc[k] = (acc[k] || 0) + v;
      });
      return acc;
    },
    {}
  );
  const leverMax = Math.max(...Object.values(leverTotals), 1);

  return (
    <div className="min-h-screen bg-zinc-50">
      <div className="max-w-4xl mx-auto px-4 py-10">
        <header className="mb-8">
          <h1 className="text-2xl font-semibold text-zinc-900">LLM savings report</h1>
          <p className="text-sm text-zinc-500 mt-1">Shared with you</p>
          <button
            type="button"
            onClick={handleCopy}
            className="mt-2 px-3 py-1.5 text-xs border border-zinc-300 rounded hover:bg-zinc-100"
          >
            {copied ? 'Copied!' : 'Copy share link'}
          </button>
        </header>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="border border-zinc-200 rounded-lg p-5 bg-white">
            <p className="text-xs text-zinc-500 mb-1">Current monthly</p>
            <p className="text-2xl font-semibold text-zinc-900">{formatMoney(report.totalCurrentCost)}</p>
          </div>
          <div className="border border-zinc-200 rounded-lg p-5 bg-white">
            <p className="text-xs text-zinc-500 mb-1">Optimised monthly</p>
            <p className="text-2xl font-semibold text-zinc-900">{formatMoney(report.totalOptimizedCost)}</p>
          </div>
          <div className="border border-emerald-200 rounded-lg p-5 bg-emerald-50">
            <p className="text-xs text-emerald-700 mb-1">Annual savings</p>
            <p className="text-2xl font-semibold text-emerald-800">{formatMoney(report.annualSavings)}</p>
          </div>
        </section>

        {(report.lines || []).length > 0 && (
          <section className="mb-8">
            <h2 className="text-base font-medium text-zinc-900 mb-3">Per-line breakdown</h2>
            <div className="space-y-3">
              {report.lines.map((line, i) => (
                <div key={i} className="border border-zinc-200 rounded-lg p-4 bg-white">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <p className="text-sm font-medium text-zinc-900">Line {i + 1}</p>
                      <p className="text-xs text-zinc-500">
                        {line.currentModel} → {line.recommendedModel}
                      </p>
                    </div>
                    <p className="text-sm font-semibold text-emerald-700">
                      −{formatMoney(line.totalSavings)}/mo
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-xs text-zinc-600 mt-3">
                    <div>Current: {formatMoney(line.currentCost)}</div>
                    <div>Optimised: {formatMoney(line.optimizedCost)}</div>
                  </div>
                  {line.topModels && line.topModels.length > 0 && (
                    <div className="mt-3">
                      <p className="text-xs text-zinc-500 mb-1">Top models</p>
                      <p className="text-xs text-zinc-400 mb-1">Monthly cost on each model before caching/batch/committed levers</p>
                      <div className="space-y-1">
                        {line.topModels.map((m) => (
                          <div key={m.name} className="text-xs text-zinc-600">
                            <div className="flex justify-between">
                              <span>{m.name} ({m.tier})</span>
                              <span>{formatMoney(m.monthlyCost)}/mo</span>
                            </div>
                            {m.tradeOff && <p className="text-zinc-400">{m.tradeOff}</p>}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {Object.keys(leverTotals).length > 0 && (
          <section className="mb-8">
            <h2 className="text-base font-medium text-zinc-900 mb-3">Where the savings come from</h2>
            <div className="border border-zinc-200 rounded-lg p-5 bg-white space-y-3">
              {Object.entries(leverTotals).map(([key, value]) => (
                <div key={key}>
                  <div className="flex justify-between text-xs text-zinc-600 mb-1">
                    <span>{LEVER_LABELS[key] || key}</span>
                    <span>{formatMoney(value)}/mo</span>
                  </div>
                  <div className="h-2 bg-zinc-100 rounded overflow-hidden">
                    <div className="h-full bg-zinc-900" style={{ width: `${(value / leverMax) * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        <div className="mt-8">
          <Link to="/" className="text-sm text-zinc-900 underline">Run your own</Link>
        </div>
      </div>
    </div>
  );
}