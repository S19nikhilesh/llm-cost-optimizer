import { BrowserRouter, Routes, Route } from 'react-router-dom';
import WorkloadPage from './pages/WorkloadPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<WorkloadPage />} />
      </Routes>
    </BrowserRouter>
  );
}