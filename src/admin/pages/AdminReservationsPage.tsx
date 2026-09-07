import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Eye, Loader2, X } from 'lucide-react';
import {
  ApiError,
  adminListReservations,
  adminGetReservation,
  adminUpdateReservationStatus,
  type AdminReservation,
} from '../../services/api';

const STATUS_LABELS: Record<string, string> = {
  PENDENTE: 'Pendente',
  CONFIRMADA: 'Confirmada',
  CANCELADA: 'Cancelada',
  CONCLUIDA: 'Concluída',
};

const STATUS_COLORS: Record<string, string> = {
  PENDENTE: 'text-[#FF8963] bg-[#FF8963]/10 border-[#FF8963]/20',
  CONFIRMADA: 'text-[#E2E580] bg-[#E2E580]/10 border-[#E2E580]/20',
  CANCELADA: 'text-[#FF8963] bg-[#FF8963]/10 border-[#FF8963]/20',
  CONCLUIDA: 'text-[#FFF6E6]/70 bg-[#FFF6E6]/10 border-[#FFF6E6]/20',
};

type ReservationStatus = 'PENDENTE' | 'CONFIRMADA' | 'CANCELADA' | 'CONCLUIDA';

export const AdminReservationsPage = () => {
  const [reservations, setReservations] = useState<AdminReservation[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(20);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    status: '' as string,
    date: '' as string,
  });
  const [selectedReservation, setSelectedReservation] = useState<AdminReservation | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const fetchReservations = async () => {
    setLoading(true);
    setError('');
    try {
      const statusValue = filters.status as 'PENDENTE' | 'CONFIRMADA' | 'CANCELADA' | 'CONCLUIDA' | undefined;
      const result = await adminListReservations({
        status: filters.status ? statusValue : undefined,
        date: filters.date || undefined,
        page,
        pageSize,
      });
      setReservations(result.items);
      setTotal(result.total);
    } catch (error) {
      setError(error instanceof ApiError ? error.message : 'Não foi possível concluir a operação. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReservations();
  }, [page, filters]);

  const handleStatusChange = async (id: string, status: ReservationStatus) => {
    setUpdatingId(id);
    try {
      await adminUpdateReservationStatus(id, status);
      fetchReservations();
    } catch (error) {
      setError(error instanceof ApiError ? error.message : 'Não foi possível concluir a operação. Tente novamente.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleViewDetails = async (id: string) => {
    try {
      const reservation = await adminGetReservation(id);
      setSelectedReservation(reservation);
    } catch (error) {
      setError(error instanceof ApiError ? error.message : 'Não foi possível concluir a operação. Tente novamente.');
    }
  };

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <div className="p-8">
      {error && <p role="alert" className="mb-4 text-sm text-[#FF8963]">{error}</p>}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="font-['Cinzel',serif] text-3xl font-bold text-[#FFF6E6]">Reservas</h1>
          <p className="text-xs text-[#FFF6E6]/60 mt-1">Gerenciar solicitações de reserva</p>
        </div>
        <div className="flex gap-2">
          <select
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
            className="px-3 py-2 rounded-sm bg-[#120B06] border border-[#FFF6E6]/15 text-[#FFF6E6] text-xs font-sans focus:outline-none focus:border-[#E2E580]"
          >
            <option value="">Todos os Status</option>
            <option value="PENDENTE">Pendente</option>
            <option value="CONFIRMADA">Confirmada</option>
            <option value="CANCELADA">Cancelada</option>
            <option value="CONCLUIDA">Concluída</option>
          </select>
          <input
            type="date"
            value={filters.date}
            onChange={(e) => setFilters({ ...filters, date: e.target.value })}
            className="px-3 py-2 rounded-sm bg-[#120B06] border border-[#FFF6E6]/15 text-[#FFF6E6] text-xs font-sans focus:outline-none focus:border-[#E2E580]"
          />
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 size={32} className="text-[#E2E580] animate-spin" />
        </div>
      ) : (
        <>
          <div className="overflow-x-auto rounded-sm border border-[#FFF6E6]/10">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-[#100A06] border-b border-[#FFF6E6]/10">
                  <th className="px-4 py-3 text-left font-sans uppercase tracking-wider text-[#FFF6E6]/50">Titular</th>
                  <th className="px-4 py-3 text-left font-sans uppercase tracking-wider text-[#FFF6E6]/50">Data / Hora</th>
                  <th className="px-4 py-3 text-left font-sans uppercase tracking-wider text-[#FFF6E6]/50">Pessoas</th>
                  <th className="px-4 py-3 text-left font-sans uppercase tracking-wider text-[#FFF6E6]/50">Experiência</th>
                  <th className="px-4 py-3 text-left font-sans uppercase tracking-wider text-[#FFF6E6]/50">Status</th>
                  <th className="px-4 py-3 text-left font-sans uppercase tracking-wider text-[#FFF6E6]/50">Ações</th>
                </tr>
              </thead>
              <tbody>
                {reservations.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-[#FFF6E6]/50">
                      Nenhuma reserva encontrada
                    </td>
                  </tr>
                ) : (
                  reservations.map((reservation) => (
                    <tr key={reservation.id} className="border-b border-[#FFF6E6]/05 hover:bg-[#100A06]/50">
                      <td className="px-4 py-3">
                        <div>
                          <p className="font-medium text-[#FFF6E6]">{reservation.name}</p>
                          <p className="text-[#FFF6E6]/50">{reservation.phone}</p>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-[#FFF6E6]/70">
                        {reservation.date} às {reservation.time}
                      </td>
                      <td className="px-4 py-3 text-[#FFF6E6]/70">{reservation.guests}</td>
                      <td className="px-4 py-3 text-[#FFF6E6]/70">{reservation.experience.replace('_', ' ')}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-1 rounded-sm border font-sans font-medium ${STATUS_COLORS[reservation.status]}`}>
                          {STATUS_LABELS[reservation.status]}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleViewDetails(reservation.id)}
                            className="p-1.5 rounded text-[#FFF6E6]/50 hover:text-[#E2E580] transition-colors"
                            title="Ver detalhes"
                          >
                            <Eye size={14} />
                          </button>
                          <select
                            value={reservation.status}
                            onChange={(e) => handleStatusChange(reservation.id, e.target.value as ReservationStatus)}
                            disabled={updatingId === reservation.id}
                            className="px-2 py-1 rounded-sm bg-[#100A06] border border-[#FFF6E6]/15 text-[#FFF6E6] text-xs font-sans focus:outline-none focus:border-[#E2E580] cursor-pointer"
                          >
                            <option value="PENDENTE">Pendente</option>
                            <option value="CONFIRMADA">Confirmada</option>
                            <option value="CANCELADA">Cancelada</option>
                            <option value="CONCLUIDA">Concluída</option>
                          </select>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-6">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-3 py-2 rounded-sm bg-[#120B06] border border-[#FFF6E6]/15 text-[#FFF6E6] text-xs font-sans disabled:opacity-30 disabled:cursor-not-allowed hover:border-[#E2E580]/50 transition-colors"
              >
                <ChevronLeft size={16} />
              </button>
              <span className="px-4 text-[#FFF6E6]/70 font-sans">
                Página {page} de {totalPages} ({total} total)
              </span>
              <button
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="px-3 py-2 rounded-sm bg-[#120B06] border border-[#FFF6E6]/15 text-[#FFF6E6] text-xs font-sans disabled:opacity-30 disabled:cursor-not-allowed hover:border-[#E2E580]/50 transition-colors"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          )}
        </>
      )}

      {/* Modal de Detalhes */}
      {selectedReservation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#080604]/90 backdrop-blur-md">
          <div className="bg-[#120B06] border border-[#FFF6E6]/20 rounded-sm max-w-2xl w-full max-h-[80vh] overflow-y-auto shadow-2xl">
            <div className="p-6 border-b border-[#FFF6E6]/10 flex items-center justify-between">
              <h2 className="font-['Cinzel',serif] text-xl font-bold text-[#FFF6E6]">Detalhes da Reserva</h2>
              <button
                onClick={() => setSelectedReservation(null)}
                className="p-2 rounded text-[#FFF6E6]/70 hover:text-[#FFF6E6]"
              >
                <X size={20} />
              </button>
            </div>
            <div className="p-6 space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-[#FFF6E6]/50">Titular</p>
                  <p className="font-medium text-[#FFF6E6]">{selectedReservation.name}</p>
                </div>
                <div>
                  <p className="text-[#FFF6E6]/50">Telefone</p>
                  <p className="font-medium text-[#FFF6E6]">{selectedReservation.phone}</p>
                </div>
                <div>
                  <p className="text-[#FFF6E6]/50">Data / Hora</p>
                  <p className="font-medium text-[#FFF6E6]">{selectedReservation.date} às {selectedReservation.time}</p>
                </div>
                <div>
                  <p className="text-[#FFF6E6]/50">Pessoas</p>
                  <p className="font-medium text-[#FFF6E6]">{selectedReservation.guests}</p>
                </div>
                <div>
                  <p className="text-[#FFF6E6]/50">Experiência</p>
                  <p className="font-medium text-[#FFF6E6]">{selectedReservation.experience.replace('_', ' ')}</p>
                </div>
                <div>
                  <p className="text-[#FFF6E6]/50">Status</p>
                  <span className={`px-2 py-1 rounded-sm border font-sans font-medium ${STATUS_COLORS[selectedReservation.status]}`}>
                    {STATUS_LABELS[selectedReservation.status]}
                  </span>
                </div>
                <div className="col-span-2">
                  <p className="text-[#FFF6E6]/50">Observações</p>
                  <p className="font-medium text-[#FFF6E6]">{selectedReservation.notes || '—'}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-[#FFF6E6]/50">Criado em</p>
                  <p className="font-medium text-[#FFF6E6]">{new Date(selectedReservation.createdAt).toLocaleString('pt-BR')}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
