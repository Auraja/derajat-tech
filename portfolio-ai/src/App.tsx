import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AdminApp } from './pages/Admin';
import { ArticlePage } from './pages/ArticlePage';
import { HomePage } from './pages/HomePage';
import { LabPage } from './pages/LabPage';
import { ProjectPage } from './pages/ProjectPage';

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/projects/:slug" element={<ProjectPage />} />
      <Route path="/articles/:slug" element={<ArticlePage />} />
      <Route path="/lab" element={<LabPage />} />
      <Route path="/admin/*" element={<AdminApp />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return <BrowserRouter><AppRoutes /></BrowserRouter>;
}
