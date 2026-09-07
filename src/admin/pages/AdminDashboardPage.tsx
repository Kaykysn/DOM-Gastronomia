import { useState, useEffect } from 'react';
import { Calendar, Tag, Package, FileText, ArrowRight, Loader2 } from 'lucide-react';
import { adminListReservations, adminListCategories, adminListProducts, adminGetAuditLogs, type AuditLog } from '../../services/api';
import { Link } from 'react-router-dom';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  tone: 'salmon' | 'wasabi';
  link: string;
}

const StatCard = ({ title, value, icon, tone, link }: StatCardProps) => (
  <Link to={link} className="group p-6 rounded-sm bg-[#120B06] border border-[#FFF6E6]/10 hover:border-[#E2E580]/50 transition-colors">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-xs font-sans uppercase tracking-wider text-[#FFF6E6]/50">{title}</p>
        <p className="font-['Cinzel',serif] text-3xl font-bold text-[#FFF6E6] mt-1">{value}</p>
      </div>
      <div className={tone === 'salmon' ? 'rounded-sm bg-[#FF8963]/20 p-3 text-[#FF8963]' : 'rounded-sm bg-[#E2E580]/20 p-3 text-[#E2E580]'}>
        {icon}
      </div>
    </div>
  </Link>
);

export const AdminDashboardPage = () => {
  const [stats, setStats] = useState<{
    pendingReservations: number;
    totalCategories: number;
    activeProducts: number;
    recentAuditLogs: number;
  }>({
    pendingReservations: 0,
    totalCategories: 0,
    activeProducts: 0,
    recentAuditLogs: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activity, setActivity] = useState<AuditLog[]>([]);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [reservations, categories, products, auditLogs] = await Promise.all([
          adminListReservations({ status: 'PENDENTE', pageSize: 1 }),
          adminListCategories(),
          adminListProducts({ active: true, pageSize: 1 }),
          adminGetAuditLogs(1, 5),
        ]);

        setStats({
          pendingReservations: reservations.total,
          totalCategories: categories.filter(c => c.active).length,
          activeProducts: products.total,
          recentAuditLogs: auditLogs.total,
        });
        setActivity(auditLogs.items);
      } catch {
        setError('Não foi possível carregar os dados do painel. Recarregue para tentar novamente.');
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center">
        <Loader2 size={32} className="text-[#E2E580] animate-spin" />
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="font-['Cinzel',serif] text-3xl font-bold text-[#FFF6E6]">Dashboard</h1>
        <p className="text-xs text-[#FFF6E6]/60 mt-1">Visão geral do sistema</p>
      </div>
      {error && <p role="alert" className="mb-6 text-[#FF8963]">{error}</p>}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          title="Reservas Pendentes"
          value={stats.pendingReservations}
          icon={<Calendar size={24} />}
          tone="salmon"
          link="/admin/reservations"
        />
        <StatCard
          title="Categorias Ativas"
          value={stats.totalCategories}
          icon={<Tag size={24} />}
          tone="wasabi"
          link="/admin/categories"
        />
        <StatCard
          title="Produtos Ativos"
          value={stats.activeProducts}
          icon={<Package size={24} />}
          tone="salmon"
          link="/admin/products"
        />
        <StatCard
          title="Logs Recentes"
          value={stats.recentAuditLogs}
          icon={<FileText size={24} />}
          tone="wasabi"
          link="/admin/audit"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-[#120B06] border border-[#FFF6E6]/10 rounded-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-['Cinzel',serif] text-xl font-bold text-[#FFF6E6]">Ações Rápidas</h2>
          </div>
          <div className="space-y-3">
            <Link to="/admin/reservations" className="flex items-center gap-3 p-4 rounded-sm bg-[#100A06] border border-[#FFF6E6]/10 hover:border-[#E2E580]/50 transition-colors group">
              <Calendar size={20} className="text-[#FF8963] group-hover:text-[#E2E580] transition-colors" />
              <div>
                <p className="font-sans text-sm text-[#FFF6E6]">Gerenciar Reservas</p>
                <p className="text-xs text-[#FFF6E6]/50">Ver, confirmar ou cancelar solicitações</p>
              </div>
              <ArrowRight size={16} className="ml-auto text-[#FFF6E6]/40 group-hover:text-[#E2E580] transition-colors" />
            </Link>
            <Link to="/admin/products" className="flex items-center gap-3 p-4 rounded-sm bg-[#100A06] border border-[#FFF6E6]/10 hover:border-[#E2E580]/50 transition-colors group">
              <Package size={20} className="text-[#E2E580] group-hover:text-[#FF8963] transition-colors" />
              <div>
                <p className="font-sans text-sm text-[#FFF6E6]">Editar Cardápio</p>
                <p className="text-xs text-[#FFF6E6]/50">Adicionar, remover ou reordenar produtos</p>
              </div>
              <ArrowRight size={16} className="ml-auto text-[#FFF6E6]/40 group-hover:text-[#E2E580] transition-colors" />
            </Link>
            <Link to="/admin/categories" className="flex items-center gap-3 p-4 rounded-sm bg-[#100A06] border border-[#FFF6E6]/10 hover:border-[#E2E580]/50 transition-colors group">
              <Tag size={20} className="text-[#E2E580] group-hover:text-[#FF8963] transition-colors" />
              <div>
                <p className="font-sans text-sm text-[#FFF6E6]">Organizar Categorias</p>
                <p className="text-xs text-[#FFF6E6]/50">Criar, editar ou reordenar categorias</p>
              </div>
              <ArrowRight size={16} className="ml-auto text-[#FFF6E6]/40 group-hover:text-[#E2E580] transition-colors" />
            </Link>
            <Link to="/admin/audit" className="flex items-center gap-3 p-4 rounded-sm bg-[#100A06] border border-[#FFF6E6]/10 hover:border-[#E2E580]/50 transition-colors group">
              <FileText size={20} className="text-[#E2E580] group-hover:text-[#FF8963] transition-colors" />
              <div>
                <p className="font-sans text-sm text-[#FFF6E6]">Ver Auditoria</p>
                <p className="text-xs text-[#FFF6E6]/50">Histórico de alterações administrativas</p>
              </div>
              <ArrowRight size={16} className="ml-auto text-[#FFF6E6]/40 group-hover:text-[#E2E580] transition-colors" />
            </Link>
          </div>
        </div>

        <div className="bg-[#120B06] border border-[#FFF6E6]/10 rounded-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-['Cinzel',serif] text-xl font-bold text-[#FFF6E6]">Atividade Recente</h2>
            <Link to="/admin/audit" className="text-xs text-[#E2E580] hover:underline">Ver todos</Link>
          </div>
          <div className="space-y-3 text-xs">
            {activity.length === 0 ? <p className="py-8 text-center text-[#FFF6E6]/60">Nenhuma atividade registrada.</p> : activity.map((log) => <div key={log.id} className="border-b border-[#FFF6E6]/10 py-3"><p className="text-[#FFF6E6]">{log.action} · {log.entityType}</p><p className="mt-1 text-[10px] text-[#FFF6E6]/45">{new Date(log.createdAt).toLocaleString('pt-BR')}</p></div>)}
          </div>
        </div>
      </div>
    </div>
  );
};
