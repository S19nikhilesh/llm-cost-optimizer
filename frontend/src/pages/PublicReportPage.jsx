import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getReport } from '../lib/api';
import Layout from '../components/Layout';

const LEVER_LABELS = {
  downgrade: 'Model downgrade',
  caching: 'Prompt caching',
  batch: 'Batch pricing',
  routing: 'Smart routing',
  committed: 'Committed capacity',
};

const cardClass = 'border border-gray-200 rounded-lg bg-white';
const headingClass = 'text-base font-extrabold text-gray-900 mb-3';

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
      <Layout>
        <div className="py-16 text-center">
          <p className="text-sm text-gray-600 mb-3">{error}</p>
          <Link to="/" className="text-sm text-gray-900 underline">Run your own</Link>
        </div>
      </Layout>
    );
  }

  if (!report) {
    return (
      <Layout>
        <p className="py-16 text-center text-sm text-gray-500">Loading…</p>
      </Layout>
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
    <Layout>
      <header className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900">LLM savings report</h1>
          <p className="text-sm text-gray-600 mt-1">Shared with you — no login required.</p>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="px-4 py-2 text-sm font-semibold border border-gray-900 rounded hover:bg-gray-200"
        >
          {copied ? 'Copied!' : 'Copy share link'}
        </button>
      </header>

      {/* the number people open this page for comes first */}
      <section className={`${cardClass} mb-8`}>
        <div className="p-5 sm:p-6 bg-emerald-50 rounded-t-lg">
          <p className="text-sm text-emerald-800">Annual savings</p>
          <p className="text-4xl sm:text-5xl font-extrabold text-emerald-800 break-words">
            {formatMoney(report.annualSavings)}
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-5 sm:p-6">
          <div>
            <p className="text-xs text-gray-500">Current monthly</p>
            <p className="text-xl font-extrabold text-gray-900 break-words">{formatMoney(report.totalCurrentCost)}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500">Optimised monthly</p>
            <p className="text-xl font-extrabold text-gray-900 break-words">{formatMoney(report.totalOptimizedCost)}</p>
          </div>
        </div>
      </section>

      {(report.lines || []).length > 0 && (
        <section className="mb-8">
          <h2 className={headingClass}>Per-line breakdown</h2>
          <div className="space-y-3">
            {report.lines.map((line, i) => (
              <div key={i} className={`${cardClass} p-4`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-gray-900">Line {i + 1}</p>
                    <p className="text-xs text-gray-500 break-words">
                      {line.currentModel} → {line.recommendedModel}
                    </p>
                  </div>
                  <p className="text-sm font-extrabold text-emerald-700 whitespace-nowrap">
                    −{formatMoney(line.totalSavings)}/mo
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-3 text-xs text-gray-600 mt-3">
                  <div>Current: {formatMoney(line.currentCost)}</div>
                  <div>Optimised: {formatMoney(line.optimizedCost)}</div>
                </div>
                {line.topModels && line.topModels.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-gray-100">
                    <p className="text-xs font-semibold text-gray-700 mb-1">Top models</p>
                    <p className="text-xs text-gray-500 mb-2">Monthly cost on each model before caching/batch/committed levers</p>
                    <div className="space-y-1">
                      {line.topModels.map((m) => (
                        <div key={m.name} className="text-xs text-gray-600">
                          <div className="flex justify-between gap-3">
                            <span className="min-w-0 break-words">{m.name} ({m.tier})</span>
                            <span className="whitespace-nowrap">{formatMoney(m.monthlyCost)}/mo</span>
                          </div>
                          {m.tradeOff && <p className="text-gray-500">{m.tradeOff}</p>}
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
          <h2 className={headingClass}>Where the savings come from</h2>
          <div className={`${cardClass} p-5 space-y-3`}>
            {Object.entries(leverTotals).map(([key, value]) => (
              <div key={key}>
                <div className="flex justify-between gap-3 text-xs text-gray-600 mb-1">
                  <span>{LEVER_LABELS[key] || key}</span>
                  <span className="whitespace-nowrap">{formatMoney(value)}/mo</span>
                </div>
                <div className="h-2 bg-gray-100 rounded overflow-hidden">
                  <div className="h-full bg-gray-900" style={{ width: `${(value / leverMax) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="pt-6 border-t border-gray-300">
        <Link
          to="/"
          className="block sm:inline-block text-center px-5 py-2.5 text-sm font-semibold bg-gray-900 text-white rounded hover:bg-black"
        >
          Run your own
        </Link>
      </div>
    </Layout>
  );
}