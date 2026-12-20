import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getReport } from '../lib/api';

function formatMoney(n) {
  return `$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export default function PublicReportPage() {
  const { id } = useParams();
  const [report, setReport] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    getReport(id).then((data) => {
      if (data.ok) setReport(data.report);
      else setError('Report not found');
    }).catch(() => setError('Could not load report'));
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

  return (
    <div className="min-h-screen bg-zinc-50">
      <div className="max-w-4xl mx-auto px-4 py-10">
        <header className="mb-8">
          <h1 className="text-2xl font-semibold text-zinc-900">LLM savings report</h1>
          <p className="text-sm text-zinc-500 mt-1">Shared with you</p>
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

        <Link to="/" className="text-sm text-zinc-600 underline">Run your own</Link>
      </div>
    </div>
  );
}