import { useLocation, Link } from 'react-router-dom';
import { useState } from 'react';
import { postReport, postLead } from '../lib/api';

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

export default function ResultsPage() {
  const location = useLocation();
  const [sharing, setSharing] = useState(false);
  const [shareUrl, setShareUrl] = useState(null);
  const [shareError, setShareError] = useState(null);
  const [leadEmail, setLeadEmail] = useState('');
  const [leadCompany, setLeadCompany] = useState('');
  const [leadRole, setLeadRole] = useState('');
  const [leadSpendBand, setLeadSpendBand] = useState('');
  const [leadSubmitting, setLeadSubmitting] = useState(false);
  const [leadSuccess, setLeadSuccess] = useState(false);
  const [leadError, setLeadError] = useState(null);

  const state = location.state;

  if (!state || !state.results) {
    return (
      <div className="min-h-screen bg-zinc-50 flex items-center justify-center p-6">
        <div className="text-center">
          <p className="text-zinc-600 text-sm mb-3">No results to show.</p>
          <Link to="/" className="text-sm underline text-zinc-900">Start over</Link>
        </div>
      </div>
    );
  }

  const handleShare = async () => {
    setSharing(true);
    setShareError(null);
    try {
      const result = await postReport(results);
      if (result.ok) {
        const url = `${window.location.origin}/report/${result.id}`;
        setShareUrl(url);
      } else {
        setShareError(result.error || 'Could not create share link.');
      }
    } catch {
      setShareError('Could not reach the server.');
    } finally {
      setSharing(false);
    }
  };

  const handleLeadSubmit = async (e) => {
    e.preventDefault();
    setLeadSubmitting(true);
    setLeadError(null);
    try {
      // Ensure report is saved so we have a URL
      let url = shareUrl;
      if (!url) {
        const reportRes = await postReport(results);
        if (reportRes.ok) {
          url = `${window.location.origin}/report/${reportRes.id}`;
          setShareUrl(url);
        }
      }
  
      const result = await postLead({
        email: leadEmail,
        company: leadCompany || undefined,
        role: leadRole || undefined,
        spendBand: leadSpendBand || undefined,
        reportUrl: url || undefined,
        savings: formatMoney(results.annualSavings),
      });
      if (result.ok) {
        setLeadSuccess(true);
      } else {
        setLeadError(result.error || 'Could not save your email.');
      }
    } catch {
      setLeadError('Could not reach the server.');
    } finally {
      setLeadSubmitting(false);
    }
  };

  const { results} = state;
  const totalSavings = results.totalSavings;

  const leverTotals = results.lines.reduce(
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
        <Link to="/" className="text-sm text-zinc-500 hover:text-zinc-900">← Back</Link>

        <header className="mt-6 mb-8">
          <h1 className="text-2xl font-semibold text-zinc-900">Your savings report</h1>
        </header>

        <div className="mb-8">
        <button
            type="button"
            onClick={handleShare}
            disabled={sharing}
            className="px-4 py-2 text-sm border border-zinc-300 rounded hover:bg-zinc-100 disabled:opacity-50"
        >
            {sharing ? 'Creating link…' : 'Get shareable link'}
        </button>
        {shareUrl && (
            <div className="mt-3 text-sm">
            <span className="text-zinc-500">Public link: </span>
            <a href={shareUrl} className="text-zinc-900 underline break-all">{shareUrl}</a>
            </div>
        )}
        {shareError && <p className="mt-2 text-sm text-red-600">{shareError}</p>}
        </div>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="border border-zinc-200 rounded-lg p-5 bg-white">
            <p className="text-xs text-zinc-500 mb-1">Current monthly spend</p>
            <p className="text-2xl font-semibold text-zinc-900">{formatMoney(results.totalCurrentCost)}</p>
          </div>
          <div className="border border-zinc-200 rounded-lg p-5 bg-white">
            <p className="text-xs text-zinc-500 mb-1">Optimised monthly spend</p>
            <p className="text-2xl font-semibold text-zinc-900">{formatMoney(results.totalOptimizedCost)}</p>
          </div>
          <div className="border border-emerald-200 rounded-lg p-5 bg-emerald-50">
            <p className="text-xs text-emerald-700 mb-1">Annual savings</p>
            <p className="text-2xl font-semibold text-emerald-800">{formatMoney(results.annualSavings)}</p>
          </div>
        </section>

        {totalSavings > 1000 && (
          <section className="border border-zinc-900 bg-zinc-900 text-white rounded-lg p-6 mb-8">
            <h2 className="text-lg font-medium mb-1">Capture more of this saving with Meterline</h2>
            <p className="text-sm text-zinc-300">
              At {formatMoney(totalSavings)}/month in potential savings, committed capacity and routing
              through Meterline can lock in a larger share. Book a call to see the numbers for your stack.
            </p>
          </section>
        )}

        {totalSavings < 50 && (
          <section className="border border-zinc-200 bg-white rounded-lg p-6 mb-8">
            <h2 className="text-base font-medium text-zinc-900 mb-1">Your setup is already efficient</h2>
            <p className="text-sm text-zinc-600">
              We found less than $50/month in savings. No inflated numbers — this is an honest read.
              We can notify you when prices drop for your stack.
            </p>
          </section>
        )}

        <section className="mb-8">
          <h2 className="text-base font-medium text-zinc-900 mb-3">Per-line breakdown</h2>
          <div className="space-y-3">
            {results.lines.map((line, i) => (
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
              </div>
            ))}
          </div>
        </section>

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
                  <div
                    className="h-full bg-zinc-900"
                    style={{ width: `${(value / leverMax) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
        
        <section className="mb-8">
            <div className="border border-zinc-200 rounded-lg p-6 bg-white">
                <h2 className="text-base font-medium text-zinc-900 mb-1">
                {totalSavings > 1000 ? 'Book a call with Meterline' : 'Save this report'}
                </h2>
                <p className="text-sm text-zinc-600 mb-4">
                {totalSavings > 1000
                    ? 'Teams saving over $1,000/month can capture more with committed capacity. Drop your email and we\'ll reach out.'
                    : 'Get a copy of this report and hear when prices drop for your stack.'}
                </p>
                {leadSuccess ? (
                <p className="text-sm text-emerald-700">Thanks — we'll be in touch.</p>
                ) : (
                <form onSubmit={handleLeadSubmit} className="space-y-3">
                    <input
                    type="email"
                    required
                    value={leadEmail}
                    onChange={(e) => setLeadEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="w-full border border-zinc-300 rounded px-3 py-2 text-sm"
                    />
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <input
                        type="text"
                        value={leadCompany}
                        onChange={(e) => setLeadCompany(e.target.value)}
                        placeholder="Company (optional)"
                        className="border border-zinc-300 rounded px-3 py-2 text-sm"
                    />
                    <input
                        type="text"
                        value={leadRole}
                        onChange={(e) => setLeadRole(e.target.value)}
                        placeholder="Role (optional)"
                        className="border border-zinc-300 rounded px-3 py-2 text-sm"
                    />
                    <select
                        value={leadSpendBand}
                        onChange={(e) => setLeadSpendBand(e.target.value)}
                        className="border border-zinc-300 rounded px-3 py-2 text-sm bg-white"
                    >
                        <option value="">Monthly LLM spend</option>
                        <option value="under-100">Under $100</option>
                        <option value="100-1000">$100 – $1k</option>
                        <option value="1k-10k">$1k – $10k</option>
                        <option value="10k-plus">$10k+</option>
                    </select>
                    </div>
                    <button
                    type="submit"
                    disabled={leadSubmitting}
                    className="px-4 py-2 text-sm bg-zinc-900 text-white rounded hover:bg-zinc-800 disabled:bg-zinc-300"
                    >
                    {leadSubmitting ? 'Saving…' : totalSavings > 1000 ? 'Request a call' : 'Save report'}
                    </button>
                    {leadError && <p className="text-sm text-red-600">{leadError}</p>}
                </form>
                )}
            </div>
        </section>
        
        <div className="text-xs text-zinc-400">
          Savings are estimates based on published list prices and assumed routing share. Review the
          assumptions before acting.
        </div>
      </div>
    </div>
  );
}