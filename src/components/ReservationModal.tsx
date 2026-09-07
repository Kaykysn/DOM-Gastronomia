import { useState, type FormEvent } from 'react';
import { RESTAURANT_INFO } from '../data/restaurantData';
import type { ReservationFormData } from '../types';
import { submitReservationRequest } from '../services/dataService';
import { X, CheckCircle, Send, Sparkles, Loader2, AlertCircle } from 'lucide-react';
import confetti from 'canvas-confetti';

interface ReservationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ReservationModal = ({
  isOpen,
  onClose,
}: ReservationModalProps) => {
  const [step, setStep] = useState<number>(1);
  const [formData, setFormData] = useState<ReservationFormData>({
    experience: 'salao',
    date: '',
    time: '19:30',
    guests: 2,
    name: '',
    phone: '',
    notes: '',
  });
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleExperienceSelect = (exp: ReservationFormData['experience']) => {
    setFormData((prev) => ({ ...prev, experience: exp }));
    setStep(2);
  };

  const handleConfirmReservation = async (e: FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const result = await submitReservationRequest(formData);
      
      if (result.success) {
        setIsSubmitted(true);
        
        try {
          confetti({
            particleCount: 50,
            spread: 60,
            origin: { y: 0.7 },
            colors: ['#E2E580', '#FF8963', '#FFF6E6'],
          });
        } catch {
          // safe fallback if confetti fails
        }
      } else {
        setSubmitError(result.message);
      }
    } catch {
      setSubmitError('Erro ao processar solicitação. Tente novamente.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // WhatsApp formatted direct link
  const experienceLabels: Record<string, string> = {
    salao: 'Salão Principal Contemporâneo',
    'sushi-bar': 'Balcão do Sushi Bar',
    omakase: 'Experiência Degustação do Chef',
    comemoracao: 'Mesa para Comemoração / Aniversário',
  };

  const generateWhatsAppMessage = () => {
    const text = `Olá, DOM Gastronomia! Gostaria de confirmar uma reserva:
• Experiência: ${experienceLabels[formData.experience || 'salao']}
• Data: ${formData.date || 'Hoje / Esta semana'}
• Horário: ${formData.time}
• Pessoas: ${formData.guests} ${formData.guests === 1 ? 'pessoa' : 'pessoas'}
• Titular: ${formData.name}
• Contato: ${formData.phone}
${formData.notes ? `• Observações: ${formData.notes}` : ''}

Agradeço e aguardo a confirmação do restaurante!`;

    return `https://wa.me/${RESTAURANT_INFO.contact.phoneRaw}?text=${encodeURIComponent(text)}`;
  };

  const minDate = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date());

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#080604]/90 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-lg bg-[#120B06] border border-[#FFF6E6]/20 rounded-sm shadow-2xl overflow-hidden">
        
        {/* Header Bar */}
        <div className="p-6 border-b border-[#FFF6E6]/10 flex items-center justify-between bg-[#100A06]/90">
          <div>
            <span className="text-[10px] font-sans uppercase tracking-[0.25em] text-[#E2E580] block">
              Concierge & Reservas
            </span>
            <h3 className="font-['Cinzel',serif] text-xl font-bold text-[#FFF6E6]">
              DOM Gastronomia
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full text-[#FFF6E6]/70 hover:text-[#FFF6E6] hover:bg-[#140C07] transition-colors cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6">
          {!isSubmitted ? (
            <>
              {/* Step indicator */}
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-[#FFF6E6]/10 text-xs">
                <span className={`font-sans tracking-wider ${step >= 1 ? 'text-[#E2E580]' : 'text-[#FFF6E6]/40'}`}>
                  1. Experiência
                </span>
                <span className="text-[#FFF6E6]/20">→</span>
                <span className={`font-sans tracking-wider ${step >= 2 ? 'text-[#E2E580]' : 'text-[#FFF6E6]/40'}`}>
                  2. Horário & Pessoas
                </span>
                <span className="text-[#FFF6E6]/20">→</span>
                <span className={`font-sans tracking-wider ${step >= 3 ? 'text-[#E2E580]' : 'text-[#FFF6E6]/40'}`}>
                  3. Seus Dados
                </span>
              </div>

              {/* Step 1: Experience Selection */}
              {step === 1 && (
                <div className="space-y-3">
                  <p className="text-xs text-[#FFF6E6]/70 font-sans mb-4">
                    Escolha a atmosfera ideal para a sua noite no Parque Tamandaré:
                  </p>

                  {[
                    {
                      id: 'salao',
                      title: 'Salão Principal',
                      desc: 'Mesas confortáveis com luz intimista de lanternas e ambiente climatizado.',
                    },
                    {
                      id: 'sushi-bar',
                      title: 'Balcão do Sushi Bar',
                      desc: 'Acompanhe a precisão dos cortes e o ritual do sushiman de perto.',
                    },
                    {
                      id: 'omakase',
                      title: 'Degustação Especial',
                      desc: 'Seleção harmonizada de criações quentes e frias da noite.',
                    },
                    {
                      id: 'comemoracao',
                      title: 'Comemoração / Encontro',
                      desc: 'Mesa preparada para aniversários, brindes ou ocasiões reservadas.',
                    },
                  ].map((exp) => (
                    <button
                      key={exp.id}
                      type="button"
                      onClick={() => handleExperienceSelect(exp.id as ReservationFormData['experience'])}
                      className={`w-full p-4 text-left rounded-sm border transition-all duration-200 cursor-pointer ${
                        formData.experience === exp.id
                          ? 'bg-[#160D07] border-[#E2E580] shadow-md'
                          : 'bg-[#120B06]/60 border-[#FFF6E6]/10 hover:border-[#FFF6E6]/30'
                      }`}
                    >
                      <span className="font-['Cinzel',serif] text-sm font-semibold text-[#FFF6E6] block">
                        {exp.title}
                      </span>
                      <span className="text-xs font-sans text-[#FFF6E6]/60 mt-0.5 block">
                        {exp.desc}
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {/* Step 2: Date, Time and Guests */}
              {step === 2 && (
                <div className="space-y-4">
                  <p className="text-xs text-[#FFF6E6]/70 font-sans mb-3">
                    Lembramos que o DOM opera de terça a domingo, a partir das 18:30 (segundas fechado).
                  </p>

                  <div>
                    <label className="block text-xs font-sans uppercase tracking-wider text-[#FFF6E6]/70 mb-1.5">
                      Data Desejada
                    </label>
                    <input
                      type="date"
                      min={minDate}
                      value={formData.date}
                      onChange={(e) =>
                        setFormData({ ...formData, date: e.target.value })
                      }
                      className="w-full p-3 rounded-sm bg-[#120B06] border border-[#FFF6E6]/15 text-[#FFF6E6] text-xs font-sans focus:outline-none focus:border-[#E2E580]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-sans uppercase tracking-wider text-[#FFF6E6]/70 mb-1.5">
                        Horário (Noturno)
                      </label>
                      <select
                        value={formData.time}
                        onChange={(e) =>
                          setFormData({ ...formData, time: e.target.value })
                        }
                        className="w-full p-3 rounded-sm bg-[#120B06] border border-[#FFF6E6]/15 text-[#FFF6E6] text-xs font-sans focus:outline-none focus:border-[#E2E580]"
                      >
                        <option value="18:30">18:30 (Abertura)</option>
                        <option value="19:00">19:00</option>
                        <option value="19:30">19:30</option>
                        <option value="20:00">20:00</option>
                        <option value="20:30">20:30</option>
                        <option value="21:00">21:00</option>
                        <option value="21:30">21:30</option>
                        <option value="22:00">22:00</option>
                        <option value="22:30">22:30</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-sans uppercase tracking-wider text-[#FFF6E6]/70 mb-1.5">
                        Número de Pessoas
                      </label>
                      <select
                        value={formData.guests}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            guests: parseInt(e.target.value, 10),
                          })
                        }
                        className="w-full p-3 rounded-sm bg-[#120B06] border border-[#FFF6E6]/15 text-[#FFF6E6] text-xs font-sans focus:outline-none focus:border-[#E2E580]"
                      >
                        {[1, 2, 3, 4, 5, 6, 7, 8, '9+'].map((g) => (
                          <option key={g} value={typeof g === 'number' ? g : 10}>
                            {g} {g === 1 ? 'pessoa' : 'pessoas'}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="flex gap-3 pt-4">
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="px-4 py-2.5 rounded-sm bg-[#160D07] text-[#FFF6E6]/70 hover:text-[#FFF6E6] text-xs font-sans tracking-wider uppercase border border-[#FFF6E6]/10"
                    >
                      Voltar
                    </button>
                    <button
                      type="button"
                      onClick={() => setStep(3)}
                      className="flex-1 py-2.5 rounded-sm bg-[#E2E580] hover:bg-[#ECEE9D] text-[#080604] font-sans font-semibold text-xs tracking-wider uppercase transition-colors"
                    >
                      Continuar para Dados
                    </button>
                  </div>
                </div>
              )}

              {/* Step 3: Contact and Notes */}
              {step === 3 && (
                <form onSubmit={handleConfirmReservation} className="space-y-4">
                  {submitError && (
                    <div className="p-3 rounded-sm bg-[#2A0A0A] border border-[#FF8963]/30 flex items-center gap-2 text-xs text-[#FF8963]">
                      <AlertCircle size={14} />
                      <span>{submitError}</span>
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-sans uppercase tracking-wider text-[#FFF6E6]/70 mb-1.5">
                      Nome Completo
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Ex.: Carolina Silva"
                      value={formData.name}
                      onChange={(e) =>
                        setFormData({ ...formData, name: e.target.value })
                      }
                      className="w-full p-3 rounded-sm bg-[#120B06] border border-[#FFF6E6]/15 text-[#FFF6E6] placeholder-[#FFF6E6]/30 text-xs font-sans focus:outline-none focus:border-[#E2E580]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-sans uppercase tracking-wider text-[#FFF6E6]/70 mb-1.5">
                      Telefone / WhatsApp
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="(22) 99999-9999"
                      value={formData.phone}
                      onChange={(e) =>
                        setFormData({ ...formData, phone: e.target.value })
                      }
                      className="w-full p-3 rounded-sm bg-[#120B06] border border-[#FFF6E6]/15 text-[#FFF6E6] placeholder-[#FFF6E6]/30 text-xs font-sans focus:outline-none focus:border-[#E2E580]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-sans uppercase tracking-wider text-[#FFF6E6]/70 mb-1.5">
                      Observações Especiais (Opcional)
                    </label>
                    <textarea
                      rows={2}
                      placeholder="Preferência de mesa ou ocasião. Não informe dados de saúde, documentos ou pagamentos."
                      value={formData.notes}
                      onChange={(e) =>
                        setFormData({ ...formData, notes: e.target.value })
                      }
                      className="w-full p-3 rounded-sm bg-[#120B06] border border-[#FFF6E6]/15 text-[#FFF6E6] placeholder-[#FFF6E6]/30 text-xs font-sans focus:outline-none focus:border-[#E2E580]"
                    />
                  </div>

                  <div className="flex gap-3 pt-4">
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="px-4 py-2.5 rounded-sm bg-[#160D07] text-[#FFF6E6]/70 hover:text-[#FFF6E6] text-xs font-sans tracking-wider uppercase border border-[#FFF6E6]/10"
                    >
                      Voltar
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="flex-1 py-3 rounded-sm bg-[#E2E580] hover:bg-[#ECEE9D] text-[#080604] font-sans font-semibold text-xs tracking-wider uppercase transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 size={16} className="animate-spin" />
                          Enviando...
                        </>
                      ) : (
                        <>
                          <CheckCircle size={16} />
                          Confirmar Reserva
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </>
          ) : (
            /* Confirmation Screen */
            <div className="text-center py-4 space-y-5 animate-fadeIn">
              <div className="w-14 h-14 rounded-full bg-[#E2E580]/20 border border-[#E2E580] text-[#E2E580] flex items-center justify-center mx-auto">
                <Sparkles size={24} />
              </div>

              <div>
                <h4 className="font-['Cinzel',serif] text-xl font-bold text-[#FFF6E6] mb-1">
                  Solicitação Registrada!
                </h4>
                <p className="text-xs font-sans text-[#FFF6E6]/70 max-w-xs mx-auto">
                  Sua solicitação foi registrada no sistema. Para prioridade imediata, envie os dados direto para o WhatsApp do restaurante.
                </p>
              </div>

              {/* Summary Card */}
              <div className="p-4 rounded-sm bg-[#160D07] border border-[#FFF6E6]/15 text-left text-xs font-sans space-y-2">
                <div className="flex justify-between">
                  <span className="text-[#FFF6E6]/50">Titular:</span>
                  <span className="text-[#FFF6E6] font-medium">{formData.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#FFF6E6]/50">Experiência:</span>
                  <span className="text-[#E2E580]">{experienceLabels[formData.experience || 'salao']}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#FFF6E6]/50">Data & Horário:</span>
                  <span className="text-[#FFF6E6]">{formData.date || 'Hoje'} às {formData.time}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#FFF6E6]/50">Pessoas:</span>
                  <span className="text-[#FFF6E6]">{formData.guests}</span>
                </div>
              </div>

              {/* Direct WhatsApp Action to verified phone */}
              <div className="space-y-2 pt-2">
                <a
                  href={generateWhatsAppMessage()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3.5 rounded-sm bg-[#E2E580] hover:bg-[#ECEE9D] text-[#080604] font-sans font-semibold text-xs tracking-wider uppercase transition-colors flex items-center justify-center gap-2 shadow-lg"
                >
                  <Send size={15} />
                  <span>Enviar no WhatsApp do DOM</span>
                </a>

                <button
                  onClick={onClose}
                  className="w-full py-2.5 text-xs text-[#FFF6E6]/60 hover:text-[#FFF6E6] font-sans"
                >
                  Fechar janela
                </button>
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
