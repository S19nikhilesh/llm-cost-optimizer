import { BrowserRouter, Routes, Route } from 'react-router-dom';
import WorkloadPage from './pages/WorkloadPage';
import ResultsPage from './pages/ResultsPage';
import PublicReportPage from './pages/PublicReportPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<WorkloadPage />} />
        <Route path="/results" element={<ResultsPage />} />
        <Route path="/report-view/:id" element={<PublicReportPage />} />
        <Route path="/report/:id" element={<PublicReportPage />} />
      </Routes>
    </BrowserRouter>
  );
}