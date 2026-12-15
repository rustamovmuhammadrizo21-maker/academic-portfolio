import React, { Suspense, lazy } from 'react';
import { Route, Routes, Navigate } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { HomePage } from './pages/HomePage';

const AdminApp = lazy(() => import('./pages/admin/AdminApp'));

const App: React.FC = () => (
  <MotionConfig reducedMotion="user">
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route
        path="/admin/*"
        element={
          <Suspense
            fallback={
              <div className="portfolio-canvas flex min-h-screen items-center justify-center text-sm text-text-secondary">
                Yuklanmoqda...
              </div>
            }
          >
            <AdminApp />
          </Suspense>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  </MotionConfig>
);

export default App;
