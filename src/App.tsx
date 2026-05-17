import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/layout/Layout';
import { LandingPage } from './pages/LandingPage';
import { UploadPage } from './pages/UploadPage';
import { SearchPage } from './pages/SearchPage';
import { PlagiarismPage } from './pages/PlagiarismPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { VisualizationPage } from './pages/VisualizationPage';
import { DocumentProvider } from './hooks/useDocuments';

function App() {
  return (
    <DocumentProvider>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/upload" element={<UploadPage />} />
            <Route path="/search" element={<SearchPage />} />
            <Route path="/plagiarism" element={<PlagiarismPage />} />
            <Route path="/analytics" element={<AnalyticsPage />} />
            <Route path="/visualization" element={<VisualizationPage />} />
            <Route path="/dashboard" element={<Navigate to="/upload" replace />} />
            <Route path="/ai-analysis" element={<Navigate to="/search" replace />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </DocumentProvider>
  );
}

export default App;
