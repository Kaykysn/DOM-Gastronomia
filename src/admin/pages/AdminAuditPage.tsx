import { useState, useEffect } from 'react';
import { Loader2, ChevronLeft, ChevronRight } from 'lucide-react';
import {
  ApiError,
  adminGetAuditLogs,
  type AuditLog,
} from '../../services/api';

export const AdminAuditPage = () => {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 50;
  const [total, setTotal] = useState(0);

  const fetchLogs = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await adminGetAuditLogs(page, pageSize);
      setLogs(data.items);
      setTotal(data.total);
    } catch (error) {
      setError(error instanceof ApiError ? error.message : 'Não foi possível concluir a operação. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [page]);

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getActionColor = (action: string) => {
    if (action.startsWith('CREATE')) return 'text-[#E2E580] bg-[#E2E580]/10 border-[#E2E580]/20';
    if (action.startsWith('UPDATE') || action.startsWith('CHANGE')) return 'text-[#FF8963] bg-[#FF8963]/10 border-[#FF8963]/20';
    if (action.startsWith('DELETE') || action.startsWith('DEACTIVATE')) return 'text-[#FF4444] bg-[#FF4444]/10 border-[#FF4444]/20';
    if (action.startsWith('ACTIVATE') || action.startsWith('FEATURE')) return 'text-[#00C853] bg-[#00C853]/10 border-[#00C853]/20';
    return 'text-[#FFF6E6]/70 bg-[#FFF6E6]/10 border-[#FFF6E6]/20';
  };

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <div className="p-8">
      {error && <p role="alert" className="mb-4 text-sm text-[#FF8963]">{error}</p>}
      <div className="mb-8">
        <h1 className="font-['Cinzel',serif] text-3xl font-bold text-[#FFF6E6]">Auditoria</h1>
        <p className="text-xs text-[#FFF6E6]/60 mt-1">Histórico de alterações administrativas</p>
      </div>

      <div className="bg-[#120B06] border border-[#FFF6E6]/10 rounded-sm overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 size={32} className="text-[#E2E580] animate-spin" />
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-[#100A06] border-b border-[#FFF6E6]/10">
                    <th className="px-4 py-3 text-left font-sans uppercase tracking-wider text-[#FFF6E6]/50">Data/Hora</th>
                    <th className="px-4 py-3 text-left font-sans uppercase tracking-wider text-[#FFF6E6]/50">Administrador</th>
                    <th className="px-4 py-3 text-left font-sans uppercase tracking-wider text-[#FFF6E6]/50">Ação</th>
                    <th className="px-4 py-3 text-left font-sans uppercase tracking-wider text-[#FFF6E6]/50">Entidade</th>
                    <th className="px-4 py-3 text-left font-sans uppercase tracking-wider text-[#FFF6E6]/50">ID</th>
                    <th className="px-4 py-3 text-left font-sans uppercase tracking-wider text-[#FFF6E6]/50">Detalhes</th>
                  </tr>
                </thead>
                <tbody>
                  {logs.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-8 text-center text-[#FFF6E6]/50">
                        Nenhum log de auditoria encontrado
                      </td>
                    </tr>
                  ) : (
                    logs.map((log) => (
                      <tr key={log.id} className="border-b border-[#FFF6E6]/05 hover:bg-[#100A06]/50">
                        <td className="px-4 py-3 text-[#FFF6E6]/70">{formatDate(log.createdAt)}</td>
                        <td className="px-4 py-3 text-[#FFF6E6]">{log.admin.email}</td>
                        <td className="px-4 py-3">
                          <span className={`px-2 py-1 rounded-sm border font-sans font-medium ${getActionColor(log.action)}`}>
                            {log.action}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-[#FFF6E6]/70">{log.entityType}</td>
                        <td className="px-4 py-3 text-[#FFF6E6]/50 font-mono">{log.entityId}</td>
                        <td className="px-4 py-3 text-[#FFF6E6]/50">
                          {log.metadata && typeof log.metadata === 'object' && Object.keys(log.metadata).length > 0 ? (
                            <pre className="text-[9px] max-h-12 overflow-auto">
                              {JSON.stringify(log.metadata, null, 2)}
                            </pre>
                          ) : (
                            '—'
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-4 p-4 border-t border-[#FFF6E6]/10">
                <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="px-3 py-2 rounded-sm bg-[#120B06] border border-[#FFF6E6]/15 text-[#FFF6E6] text-xs disabled:opacity-30"><ChevronLeft size={16} /></button>
                <span className="px-4 text-[#FFF6E6]/70">Página {page} de {totalPages}</span>
                <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page >= totalPages} className="px-3 py-2 rounded-sm bg-[#120B06] border border-[#FFF6E6]/15 text-[#FFF6E6] text-xs disabled:opacity-30"><ChevronRight size={16} /></button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
