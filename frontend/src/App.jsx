import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';

const WorkloadPage = lazy(() => import('./pages/WorkloadPage'));
const ResultsPage = lazy(() => import('./pages/ResultsPage'));
const PublicReportPage = lazy(() => import('./pages/PublicReportPage'));

export default function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<div className="p-8 text-center text-sm text-gray-500">Loading…</div>}>
        <Routes>
          <Route path="/" element={<WorkloadPage />} />
          <Route path="/results" element={<ResultsPage />} />
          <Route path="/report-view/:id" element={<PublicReportPage />} />
          <Route path="/report/:id" element={<PublicReportPage />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}