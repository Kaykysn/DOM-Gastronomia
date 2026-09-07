import { useAdminAuth } from '../AdminApp';
import { NavLink, Outlet } from 'react-router-dom';
import { LogOut, LayoutDashboard, Calendar, Tag, Package, FileText, Loader2, Menu, Settings, X } from 'lucide-react';
import { useState } from 'react';

export const AdminLayout = () => {
  const { user, logout, loading } = useAdminAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [logoutError, setLogoutError] = useState('');

  if (loading) {
    return (
      <div className="min-h-screen bg-[#080604] flex items-center justify-center">
        <Loader2 size={32} className="text-[#E2E580] animate-spin" />
      </div>
    );
  }

  const navItems = [
    { path: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/admin/reservations', label: 'Reservas', icon: Calendar },
    { path: '/admin/categories', label: 'Categorias', icon: Tag },
    { path: '/admin/products', label: 'Produtos', icon: Package },
    { path: '/admin/audit', label: 'Auditoria', icon: FileText },
    { path: '/admin/settings', label: 'Configurações', icon: Settings },
  ];

  const handleLogout = async () => {
    setLogoutError('');
    try {
      await logout();
      setSidebarOpen(false);
    } catch {
      setLogoutError('Não foi possível encerrar a sessão. Tente novamente.');
    }
  };

  return (
    <div className="min-h-screen bg-[#080604] text-[#FFF6E6] font-sans">
      {/* Sidebar Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#080604]/80 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 z-50 h-full w-64 bg-[#100A06] border-r border-[#FFF6E6]/10 transform transition-transform duration-300 lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="p-6 border-b border-[#FFF6E6]/10 flex items-center justify-between">
            <div>
              <span className="text-[10px] font-sans uppercase tracking-[0.25em] text-[#E2E580] block">
                Painel Administrativo
              </span>
              <h3 className="font-['Cinzel',serif] text-xl font-bold text-[#FFF6E6]">
                DOM Gastronomia
              </h3>
            </div>
            <button
              className="lg:hidden p-2 rounded text-[#FFF6E6]/70 hover:text-[#FFF6E6]"
              aria-label="Fechar menu"
              onClick={() => setSidebarOpen(false)}
            >
              <X size={24} />
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
            {navItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) => `
                  flex items-center gap-3 px-4 py-3 rounded-sm text-xs font-sans tracking-wider uppercase transition-all duration-200 ${
                    isActive
                      ? 'bg-[#160D07] text-[#E2E580] border border-[#E2E580] shadow-md'
                      : 'text-[#FFF6E6]/70 hover:text-[#FFF6E6] hover:bg-[#120B06]/50'
                  }
                `}
                onClick={() => setSidebarOpen(false)}
              >
                <item.icon size={18} className="shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>

          {/* User & Logout */}
          <div className="p-4 border-t border-[#FFF6E6]/10">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-8 rounded-full bg-[#E2E580]/20 border border-[#E2E580] flex items-center justify-center">
                <span className="text-xs font-bold text-[#E2E580]">
                  {user?.email?.charAt(0).toUpperCase() || 'A'}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-sans text-[#FFF6E6]/50 truncate">Administrador</p>
                <p className="text-[10px] font-sans text-[#FFF6E6]/40 truncate">{user?.email}</p>
              </div>
            </div>
            {logoutError && <p role="alert" className="text-xs text-[#FF8963] mb-2">{logoutError}</p>}
            <button
              onClick={() => void handleLogout()}
              className="w-full flex items-center gap-3 px-4 py-2.5 rounded-sm text-xs font-sans uppercase text-[#FFF6E6]/70 hover:text-[#FF8963] transition-colors"
            >
              <LogOut size={16} />
              Sair
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="lg:ml-64 min-h-screen">
        {/* Top Bar Mobile */}
        <header className="lg:hidden fixed top-0 left-0 right-0 z-30 bg-[#100A06] border-b border-[#FFF6E6]/10">
          <div className="flex items-center justify-between p-4">
            <button
              aria-label="Abrir menu"
              onClick={() => setSidebarOpen(true)}
              className="p-2 rounded text-[#FFF6E6]/70 hover:text-[#FFF6E6]"
            >
              <Menu size={24} />
            </button>
            <span className="font-['Cinzel',serif] text-lg font-bold text-[#FFF6E6]">DOM Admin</span>
            <div className="w-10" />
          </div>
        </header>

        <div className="pt-16 lg:pt-0">
          <Outlet />
        </div>
      </main>
    </div>
  );
};
