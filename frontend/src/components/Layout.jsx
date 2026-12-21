import { Link } from 'react-router-dom';

export default function Layout({ children }) {
  return (
    <div
      className="min-h-screen flex flex-col bg-stone-100 text-emerald-950"
      style={{ fontFamily: "'Nunito', ui-rounded, system-ui, sans-serif" }}
    >
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;800&display=swap');`}</style>

      <header className="bg-emerald-800 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-5 py-5 flex flex-wrap items-center justify-between gap-3">
          <Link to="/" className="text-xl font-extrabold hover:text-emerald-200">
            Meterline Optimizer
          </Link>
          <span className="text-sm text-emerald-200">LLM cost savings</span>
        </div>
      </header>

      <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-5 py-8">
        {children}
      </main>

      <footer className="bg-emerald-950 text-emerald-100">
        <div className="max-w-4xl mx-auto px-4 sm:px-5 py-5 flex flex-wrap items-center justify-between gap-2 text-sm">
          <span>Estimates only — verify with your provider's current pricing.</span>
          <span className="text-emerald-300">2026 · Meterline</span>
        </div>
      </footer>
    </div>
  );
}