import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { ToastProvider } from './components/ToastContext';
import Layout from './components/Layout';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import InputTransactionPage from './pages/InputTransactionPage';
import HistoryPage from './pages/HistoryPage';
import MonthlyReportPage from './pages/MonthlyReportPage';
import DocumentsPage from './pages/DocumentsPage';
import SettingsPage from './pages/SettingsPage';
import AboutPage from './pages/AboutPage';

function ProtectedRoute({ children }) {
  const token = localStorage.getItem('tps3r_token');
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ToastProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <Layout />
                </ProtectedRoute>
              }
            >
              <Route index element={<DashboardPage />} />
              <Route path="input" element={<InputTransactionPage />} />
              <Route path="riwayat" element={<HistoryPage />} />
              <Route path="laporan" element={<MonthlyReportPage />} />
              <Route path="dokumen" element={<DocumentsPage />} />
              <Route path="pengaturan" element={<SettingsPage />} />
              <Route path="tentang" element={<AboutPage />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </ToastProvider>
    </MotionConfig>
  );
}
