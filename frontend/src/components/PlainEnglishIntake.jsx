import { useState } from 'react';
import { postIntake } from '../lib/api';

const MAX_LENGTH = 2000;

export default function PlainEnglishIntake({ onExtracted }) {
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const handleExtract = async () => {
    setLoading(true);
    setError(null);
    setSuccess(false);
    try {
      const result = await postIntake(text);
      if (result.ok && result.lines.length > 0) {
        onExtracted(result.lines);
        setSuccess(true);
      } else {
        setError(result.error || 'Could not extract workload. Please use the form below.');
      }
    } catch {
      setError('Could not reach the server. Please use the form below.');
    } finally {
      setLoading(false);
    }
  };

  const tooLong = text.length > MAX_LENGTH;

  return (
    <div className="border border-zinc-200 rounded-lg p-4 bg-white mb-6">
      <label htmlFor="intake-text" className="block text-sm font-medium text-zinc-800 mb-1">
        Describe your workload in plain English
      </label>
      <p className="text-xs text-zinc-600 mb-3">
        Example: "We run a support bot on GPT-6.3-Astra, 40k chats a month,
        and a nightly job that tags 200k tickets on GPT-6-Luna."
      </p>

      <textarea
        id="intake-text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={3}
        className="w-full border border-zinc-300 rounded px-3 py-2 text-sm"
        placeholder="Type your workload description…"
      />

      <div className="flex items-center justify-between mt-2">
        <span className={`text-xs ${tooLong ? 'text-red-600' : 'text-zinc-600'}`}>
          {text.length} / {MAX_LENGTH}
        </span>
        <button
          type="button"
          onClick={handleExtract}
          disabled={loading || text.trim().length === 0 || tooLong}
          className="px-4 py-2 text-sm bg-zinc-900 text-white rounded hover:bg-zinc-800 disabled:bg-zinc-300 disabled:cursor-not-allowed"
        >
          {loading ? 'Extracting…' : 'Extract with AI'}
        </button>
      </div>

      {error && (
        <p className="mt-2 text-sm text-red-600">{error}</p>
      )}
      {success && (
        <p className="mt-2 text-sm text-emerald-700">
          Extracted — fields marked "AI" were inferred. Review and edit the fields below.
        </p>
      )}
    </div>
  );
}