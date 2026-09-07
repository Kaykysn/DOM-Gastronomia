import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ApiError, adminChangePassword } from '../../services/api';
import { useAdminAuth } from '../AdminApp';

export const AdminSettingsPage = () => {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { checkAuth } = useAdminAuth();
  const navigate = useNavigate();

  async function submit(event: React.FormEvent) {
    event.preventDefault(); setError(null);
    if (newPassword !== confirmation) { setError('As novas senhas não coincidem.'); return; }
    setLoading(true);
    try {
      await adminChangePassword(currentPassword, newPassword);
      await checkAuth();
      navigate('/admin/login', { replace: true });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Não foi possível trocar a senha.');
    } finally { setLoading(false); }
  }

  return <div className="p-8"><h1 className="font-['Cinzel',serif] text-3xl font-bold text-[#FFF6E6]">Configurações</h1><p className="mb-8 mt-1 text-xs text-[#FFF6E6]/60">Segurança da conta administrativa</p>
    <form onSubmit={submit} className="max-w-md space-y-4 rounded-sm border border-[#FFF6E6]/10 bg-[#120B06] p-6">
      <label className="block text-xs text-[#FFF6E6]/70">Senha atual<input type="password" autoComplete="current-password" required value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} className="mt-1 w-full rounded-sm border border-[#FFF6E6]/15 bg-[#080604] px-3 py-2 text-[#FFF6E6]" /></label>
      <label className="block text-xs text-[#FFF6E6]/70">Nova senha (mínimo 12 caracteres)<input type="password" autoComplete="new-password" required minLength={12} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="mt-1 w-full rounded-sm border border-[#FFF6E6]/15 bg-[#080604] px-3 py-2 text-[#FFF6E6]" /></label>
      <label className="block text-xs text-[#FFF6E6]/70">Confirmar nova senha<input type="password" autoComplete="new-password" required minLength={12} value={confirmation} onChange={(e) => setConfirmation(e.target.value)} className="mt-1 w-full rounded-sm border border-[#FFF6E6]/15 bg-[#080604] px-3 py-2 text-[#FFF6E6]" /></label>
      {error && <p role="alert" className="text-xs text-[#FF8963]">{error}</p>}
      <button disabled={loading} className="rounded-sm bg-[#E2E580] px-5 py-2 text-xs font-semibold text-[#080604] disabled:opacity-40">{loading ? 'Salvando...' : 'Trocar senha'}</button>
    </form>
  </div>;
};
