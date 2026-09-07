import { StrictMode, Suspense, lazy } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import './index.css'
import { PrivacyPolicy } from './pages/PrivacyPolicy.tsx'
import { AppErrorBoundary } from './components/AppErrorBoundary.tsx'
const App = lazy(() => import('./App.tsx'));
const AdminApp = lazy(() => import('./admin/AdminApp.tsx'));

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppErrorBoundary>
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center text-[#FFF6E6]" role="status">Carregando...</div>}>
    <BrowserRouter>
      <Routes>
        <Route path="/admin/*" element={<AdminApp />} />
        <Route path="/privacidade" element={<PrivacyPolicy />} />
        <Route path="*" element={<App />} />
      </Routes>
    </BrowserRouter>
    </Suspense>
    </AppErrorBoundary>
  </StrictMode>,
)
