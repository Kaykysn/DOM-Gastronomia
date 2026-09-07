import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAdminAuth } from '../AdminApp';
import { Loader2, AlertCircle, Eye, EyeOff } from 'lucide-react';

export const AdminLoginPage = () => {
  const { login } = useAdminAuth();
  const navigate = useNavigate();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await login(email, password);
      navigate('/admin/dashboard');
    } catch (err) {
      if (err instanceof Error && 'status' in err) {
        const apiError = err as { status: number; message: string };
        if (apiError.status === 401) {
          setError('E-mail ou senha inválidos.');
        } else if (apiError.status === 403) {
          setError('Origem não confiável para esta operação.');
        } else if (apiError.status === 429) {
          setError('Muitas tentativas. Tente novamente em instantes.');
        } else {
          setError(apiError.message || 'Erro ao autenticar.');
        }
      } else {
        setError('Erro inesperado. Tente novamente.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#080604] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-[#120B06] border border-[#FFF6E6]/20 rounded-sm shadow-2xl overflow-hidden">
        <div className="p-8">
          <div className="text-center mb-8">
            <span className="text-[10px] font-sans uppercase tracking-[0.25em] text-[#E2E580] block mb-2">
              Área Restrita
            </span>
            <h1 className="font-['Cinzel',serif] text-2xl font-bold text-[#FFF6E6]">
              DOM Gastronomia
            </h1>
            <p className="text-xs text-[#FFF6E6]/60 mt-2">Painel administrativo</p>
          </div>

          {error && (
            <div role="alert" className="mb-6 p-3 rounded-sm bg-[#2A0A0A] border border-[#FF8963]/30 flex items-center gap-2 text-xs text-[#FF8963]">
              <AlertCircle size={14} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="admin-email" className="block text-xs font-sans uppercase tracking-wider text-[#FFF6E6]/70 mb-1.5">
                E-mail
              </label>
              <input
                id="admin-email"
                maxLength={200}
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full p-3 rounded-sm bg-[#100A06] border border-[#FFF6E6]/15 text-[#FFF6E6] placeholder-[#FFF6E6]/30 text-xs font-sans focus:outline-none focus:border-[#E2E580]"
                disabled={loading}
              />
            </div>

            <div>
              <label htmlFor="admin-password" className="block text-xs font-sans uppercase tracking-wider text-[#FFF6E6]/70 mb-1.5">
                Senha
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  maxLength={200}
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full p-3 rounded-sm bg-[#100A06] border border-[#FFF6E6]/15 text-[#FFF6E6] placeholder-[#FFF6E6]/30 text-xs font-sans focus:outline-none focus:border-[#E2E580] pr-10"
                  disabled={loading}
                />
                <button
                  type="button"
                  aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#FFF6E6]/40 hover:text-[#FFF6E6]"
                  disabled={loading}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-sm bg-[#E2E580] hover:bg-[#ECEE9D] text-[#080604] font-sans font-semibold text-xs tracking-wider uppercase transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Entrando...
                </>
              ) : (
                'Acessar Painel'
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-[10px] text-[#FFF6E6]/40">
            Acesso exclusivo à equipe do DOM Gastronomia.
          </p>
        </div>
      </div>
    </div>
  );
};
