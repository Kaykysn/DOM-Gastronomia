import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { RESTAURANT_INFO } from '../../data/restaurantData';
import { submitReservationRequest } from '../../services/dataService';
import type { ReservationFormData } from '../../types';
import { Calendar, Send, Sparkles, MessageCircle, Loader2, AlertCircle } from 'lucide-react';
import confetti from 'canvas-confetti';

export const ReservationSection = () => {
  const [formData, setFormData] = useState<ReservationFormData>({
    name: '',
    phone: '',
    date: '',
    time: '19:30',
    guests: 2,
    experience: 'salao',
    notes: '',
  });

  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitError(null);

    const result = await submitReservationRequest(formData);
    
    if (result.success) {
      setFormData(result.sanitizedData);
      setSubmitted(true);
      try {
        confetti({
          particleCount: 50,
          spread: 60,
          origin: { y: 0.8 },
          colors: ['#E2E580', '#FF8963', '#FFF6E6'],
        });
      } catch {
        // safe fallback
      }
    } else {
      setSubmitError(result.message);
    }
    
    setIsSubmitting(false);
  };

  const getWhatsAppReservationLink = () => {
    const text = `Olá, DOM Gastronomia! Gostaria de solicitar uma reserva:
• Nome: ${formData.name || 'Cliente'}
• Data: ${formData.date || 'Hoje/Esta semana'}
• Horário: ${formData.time}
• Pessoas: ${formData.guests} ${formData.guests === 1 ? 'pessoa' : 'pessoas'}
${formData.phone ? `• Contato: ${formData.phone}` : ''}
${formData.notes ? `• Observações: ${formData.notes}` : ''}

Agradeço e aguardo a confirmação da mesa!`;

    return `https://wa.me/${RESTAURANT_INFO.contact.phoneRaw}?text=${encodeURIComponent(text)}`;
  };

  const minDate = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date());

  return (
    <section id="reservas" className="relative py-32 bg-[#0E0906] border-t border-[#FFF6E6]/[0.06] overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-[#170C06] via-[#0E0906] to-[#080604] pointer-events-none" />
      <div
        className="absolute top-1/2 left-10 w-96 h-96 pointer-events-none rounded-full blur-[130px] opacity-50"
        style={{
          background: 'radial-gradient(circle, rgba(221,135,54,0.15) 0%, transparent 60%)',
        }}
      />

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#120B06] border border-[#FFF6E6]/15 mb-4">
            <Calendar size={12} className="text-[#E2E580]" />
            <span className="text-[10px] font-sans uppercase tracking-[0.3em] text-[#FFF6E6]/90">
              Hospitalidade & Mesas
            </span>
          </div>

          <h2 className="font-['Cinzel_Decorative','Cinzel',serif] text-4xl sm:text-5xl font-bold text-[#FFF6E6] tracking-wide uppercase mb-4">
            RESERVE SUA MESA
          </h2>

          <p className="text-xs sm:text-sm font-sans font-light text-[#FFF6E6]/70 leading-relaxed">
            Garanta sua experiência no turno noturno. As solicitações são confirmadas diretamente pela nossa recepção via WhatsApp.
          </p>
        </div>

        {/* Card do Formulário em Preto Quente #120B06 com Inputs Transparentes (Section 24) */}
        <div className="bg-[#120B06] border border-[#FFF6E6]/15 rounded-sm p-6 sm:p-10 shadow-2xl relative">
          {!submitted ? (
            <form onSubmit={handleSubmit} className="space-y-6">
              {submitError && (
                <div className="p-3 rounded-sm bg-[#2A0A0A] border border-[#FF8963]/30 flex items-center gap-2 text-xs text-[#FF8963]">
                  <AlertCircle size={14} />
                  <span>{submitError}</span>
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-sans uppercase tracking-wider text-[#FFF6E6] mb-2 font-medium">
                    Nome Completo *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Seu nome"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full p-3.5 rounded-sm bg-transparent border border-[#FFF6E6]/15 text-[#FFF6E6] placeholder-[#FFF6E6]/30 text-xs font-sans focus:outline-none focus:border-[#E2E580] focus:ring-1 focus:ring-[#E2E580]/30 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-sans uppercase tracking-wider text-[#FFF6E6] mb-2 font-medium">
                    Telefone / WhatsApp *
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="(22) 99999-9999"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full p-3.5 rounded-sm bg-transparent border border-[#FFF6E6]/15 text-[#FFF6E6] placeholder-[#FFF6E6]/30 text-xs font-sans focus:outline-none focus:border-[#E2E580] focus:ring-1 focus:ring-[#E2E580]/30 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-sans uppercase tracking-wider text-[#FFF6E6] mb-2 font-medium">
                    Data da Reserva *
                  </label>
                  <input
                    type="date"
                    required
                    min={minDate}
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="w-full p-3.5 rounded-sm bg-transparent border border-[#FFF6E6]/15 text-[#FFF6E6] text-xs font-sans focus:outline-none focus:border-[#E2E580] focus:ring-1 focus:ring-[#E2E580]/30 transition-colors"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-sans uppercase tracking-wider text-[#FFF6E6] mb-2 font-medium">
                      Horário
                    </label>
                    <select
                      value={formData.time}
                      onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                      className="w-full p-3.5 rounded-sm bg-[#120B06] border border-[#FFF6E6]/15 text-[#FFF6E6] text-xs font-sans focus:outline-none focus:border-[#E2E580] transition-colors"
                    >
                      <option value="18:30">18:30</option>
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
                    <label className="block text-xs font-sans uppercase tracking-wider text-[#FFF6E6] mb-2 font-medium">
                      Pessoas
                    </label>
                    <select
                      value={formData.guests}
                      onChange={(e) => setFormData({ ...formData, guests: parseInt(e.target.value, 10) })}
                      className="w-full p-3.5 rounded-sm bg-[#120B06] border border-[#FFF6E6]/15 text-[#FFF6E6] text-xs font-sans focus:outline-none focus:border-[#E2E580] transition-colors"
                    >
                      {[1, 2, 3, 4, 5, 6, 7, 8, '9+'].map((g) => (
                        <option key={g} value={typeof g === 'number' ? g : 10}>
                          {g} {g === 1 ? 'pessoa' : 'pessoas'}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-sans uppercase tracking-wider text-[#FFF6E6] mb-2 font-medium">
                  Observações (preferência de mesa ou ocasião; evite dados de saúde e documentos)
                </label>
                <textarea
                  rows={2}
                  placeholder="Ex.: Mesa próxima ao sushi bar, comemoração de aniversário..."
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full p-3.5 rounded-sm bg-transparent border border-[#FFF6E6]/15 text-[#FFF6E6] placeholder-[#FFF6E6]/30 text-xs font-sans focus:outline-none focus:border-[#E2E580] focus:ring-1 focus:ring-[#E2E580]/30 transition-colors"
                />
              </div>

              {/* Botão de Envio Claro e Sem Enganação */}
              <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4">
                <span className="text-[11px] font-sans text-[#FFF6E6]/50">
                  * Status: <strong className="text-[#E2E580] font-normal">Solicitar reserva</strong> (sujeito à confirmação de mesa).
                  <br />
                  Seus dados são usados apenas para viabilizar esta reserva.{' '}
                  <Link to="/privacidade" className="underline hover:text-[#E2E580]">
                    Saiba mais na Política de Privacidade
                  </Link>
                  .
                </span>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full sm:w-auto px-8 py-4 rounded-sm bg-[#E2E580] hover:bg-[#ECEE9D] text-[#080604] font-sans font-semibold text-xs tracking-[0.2em] uppercase transition-all duration-300 shadow-xl cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 size={14} className="animate-spin" />
                      Enviando...
                    </>
                  ) : (
                    <>
                      <Send size={14} />
                      <span>SOLICITAR RESERVA</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          ) : (
            /* Tela de Confirmação com Envio Direto ao WhatsApp Oficial */
            <div className="text-center py-6 space-y-6 animate-fadeIn">
              <div className="w-16 h-16 rounded-full bg-[#E2E580]/20 border border-[#E2E580] text-[#E2E580] flex items-center justify-center mx-auto">
                <Sparkles size={28} />
              </div>

              <div>
                <h3 className="font-['Cinzel',serif] text-2xl font-bold text-[#FFF6E6] mb-2">
                  Solicitação Pronta para Envio!
                </h3>
                <p className="text-xs sm:text-sm font-sans text-[#FFF6E6]/70 max-w-md mx-auto leading-relaxed">
                  Para prioridade no atendimento e confirmação imediata de mesa, envie os dados formatados diretamente para o WhatsApp oficial do restaurante.
                </p>
              </div>

              <div className="max-w-md mx-auto p-5 rounded-sm bg-[#100A06] border border-[#FFF6E6]/15 text-left text-xs font-sans space-y-2">
                <div className="flex justify-between">
                  <span className="text-[#FFF6E6]/50">Titular:</span>
                  <span className="text-[#FFF6E6] font-medium">{formData.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#FFF6E6]/50">Data:</span>
                  <span className="text-[#FFF6E6]">{formData.date} às {formData.time}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#FFF6E6]/50">Quantidade:</span>
                  <span className="text-[#E2E580]">{formData.guests} pessoas</span>
                </div>
              </div>

              <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-4">
                <a
                  href={getWhatsAppReservationLink()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto px-8 py-4 rounded-sm bg-[#E2E580] hover:bg-[#ECEE9D] text-[#080604] font-sans font-semibold text-xs tracking-[0.2em] uppercase transition-all flex items-center justify-center gap-2 shadow-xl cursor-pointer"
                >
                  <MessageCircle size={16} />
                  <span>Enviar no WhatsApp ({RESTAURANT_INFO.contact.phoneDisplay})</span>
                </a>

                <button
                  onClick={() => setSubmitted(false)}
                  className="px-6 py-3 rounded-sm bg-[#100A06] border border-[#FFF6E6]/20 text-xs font-sans uppercase tracking-wider text-[#FFF6E6]/70 hover:text-[#FFF6E6] cursor-pointer"
                >
                  Editar dados
                </button>
              </div>
            </div>
          )}
        </div>

      </div>
    </section>
  );
};
