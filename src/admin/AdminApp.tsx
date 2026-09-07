import { useState, useEffect, useRef, createContext, useContext, type ReactNode } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { adminMe, adminLogout, adminLogin } from '../services/api';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { AdminReservationsPage } from './pages/AdminReservationsPage';
import { AdminCategoriesPage } from './pages/AdminCategoriesPage';
import { AdminProductsPage } from './pages/AdminProductsPage';
import { AdminAuditPage } from './pages/AdminAuditPage';
import { AdminSettingsPage } from './pages/AdminSettingsPage';
import { AdminLayout } from './components/AdminLayout';
import { Loader2 } from 'lucide-react';

interface AdminAuthContextType {
  user: { email: string } | null;
  loading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
}

const AdminAuthContext = createContext<AdminAuthContextType | null>(null);

export const useAdminAuth = () => {
  const context = useContext(AdminAuthContext);
  if (!context) {
    throw new Error('useAdminAuth must be used within AdminAuthProvider');
  }
  return context;
};

const ProtectedRoute = ({ children }: { children: ReactNode }) => {
  const { user, loading, error, checkAuth } = useAdminAuth();
  
  if (loading) {
    return (
      <div className="min-h-screen bg-[#080604] flex items-center justify-center">
        <Loader2 aria-label="Verificando acesso" size={32} className="text-[#E2E580] animate-spin" />
      </div>
    );
  }
  
  if (error) {
    return <div className="min-h-screen bg-[#080604] text-[#FFF6E6] flex flex-col items-center justify-center gap-4 p-6">
      <p role="alert">{error}</p>
      <button className="border border-[#E2E580] px-4 py-2" onClick={() => void checkAuth()}>Tentar novamente</button>
    </div>;
  }

  if (!user) {
    return <Navigate to="/admin/login" replace />;
  }
  
  return <>{children}</>;
};

export const AdminAuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<{ email: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const authSequence = useRef(0);

  const checkAuth = async () => {
    const sequence = ++authSequence.current;
    setLoading(true);
    setError(null);
    try {
      const session = await adminMe();
      if (sequence === authSequence.current) setUser(session);
    } catch {
      if (sequence === authSequence.current) {
        setUser(null);
        setError('Não foi possível conectar ao painel. Confira se o servidor está disponível e tente novamente.');
      }
    } finally {
      if (sequence === authSequence.current) setLoading(false);
    }
  };

  const login = async (email: string, password: string) => {
    const sequence = ++authSequence.current;
    try {
      await adminLogin(email, password);
      const session = await adminMe();
      if (!session) throw new Error('Não foi possível iniciar a sessão. Tente novamente.');
      if (sequence === authSequence.current) { setUser(session); setError(null); }
    } finally {
      if (sequence === authSequence.current) setLoading(false);
    }
  };

  const logout = async () => {
    await adminLogout();
    ++authSequence.current;
    setUser(null);
  };

  useEffect(() => {
    void checkAuth();
    const expireSession = () => { ++authSequence.current; setUser(null); setLoading(false); };
    window.addEventListener('admin-session-expired', expireSession);
    return () => { ++authSequence.current; window.removeEventListener('admin-session-expired', expireSession); };
  }, []);

  return (
    <AdminAuthContext.Provider value={{ user, loading, error, login, logout, checkAuth }}>
      {children}
    </AdminAuthContext.Provider>
  );
};

export const AdminApp = () => {
  return (
    <AdminAuthProvider>
      <Routes>
          <Route path="login" element={<AdminLoginPage />} />
          <Route element={<ProtectedRoute><AdminLayout /></ProtectedRoute>}>
            <Route index element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="dashboard" element={<AdminDashboardPage />} />
            <Route path="reservations" element={<AdminReservationsPage />} />
            <Route path="categories" element={<AdminCategoriesPage />} />
            <Route path="products" element={<AdminProductsPage />} />
            <Route path="audit" element={<AdminAuditPage />} />
            <Route path="settings" element={<AdminSettingsPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
      </Routes>
    </AdminAuthProvider>
  );
};

export default AdminApp;
