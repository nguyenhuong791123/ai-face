import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/authStore';
import Layout from './components/Layout';
import LoginPage from './pages/LoginPage';
import HouseholdPage from './pages/HouseholdPage';
import HouseholdDetailPage from './pages/HouseholdDetailPage';
import PipelinePage from './pages/PipelinePage';
import TrialPage from './pages/TrialPage';
import DashboardPage from './pages/DashboardPage';
import ChurnPage from './pages/ChurnPage';
import RagPage from './pages/RagPage';

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const token = useAuthStore(s => s.token);
  if (!token) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/" element={
          <PrivateRoute>
            <Layout />
          </PrivateRoute>
        }>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="households" element={<HouseholdPage />} />
          <Route path="households/:id" element={<HouseholdDetailPage />} />
          <Route path="pipeline" element={<PipelinePage />} />
          <Route path="trials" element={<TrialPage />} />
          <Route path="churn" element={<ChurnPage />} />
          <Route path="rag" element={<RagPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}