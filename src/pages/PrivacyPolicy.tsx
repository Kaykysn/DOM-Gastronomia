import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { RESTAURANT_INFO } from '../data/restaurantData';

/**
 * Política de privacidade proporcional ao que o site de fato coleta:
 * só o formulário de reserva (nome, telefone, data, horário, nº de pessoas,
 * experiência, observação opcional). Sem analytics, sem pixel, sem conta de
 * cliente, sem pagamento. Por isso o texto é curto e direto — um documento
 * jurídico extenso aqui seria desproporcional ao risco real e mais difícil
 * do cliente final entender.
 */
export function PrivacyPolicy() {
  const lastUpdated = '07 de setembro de 2026';

  return (
    <div className="min-h-screen bg-[#050302] text-[#FFF6E6] px-4 sm:px-6 lg:px-8 py-16">
      <div className="max-w-3xl mx-auto">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-[#E2E580] hover:text-[#ECEE9D] mb-10"
        >
          <ArrowLeft size={14} />
          Voltar ao site
        </Link>

        <h1 className="font-['Cinzel',serif] text-2xl sm:text-3xl font-semibold mb-2">Política de Privacidade</h1>
        <p className="text-xs text-[#FFF6E6]/50 mb-10">Última atualização: {lastUpdated}</p>

        <div className="space-y-8 text-sm leading-relaxed text-[#FFF6E6]/80 font-sans">
          <section>
            <h2 className="text-[#E2E580] text-xs uppercase tracking-widest mb-2">Quem trata seus dados</h2>
            <p>
              O DOM Gastronomia, restaurante localizado em {RESTAURANT_INFO.address.street},{' '}
              {RESTAURANT_INFO.address.neighborhood}, Campos dos Goytacazes/RJ, é o responsável pelos dados
              coletados através deste site. Dúvidas ou solicitações sobre seus dados podem ser feitas pelo WhatsApp{' '}
              <a href={RESTAURANT_INFO.contact.whatsappUrl} className="text-[#E2E580] hover:underline">
                {RESTAURANT_INFO.contact.phoneDisplay}
              </a>
              .
            </p>
          </section>

          <section>
            <h2 className="text-[#E2E580] text-xs uppercase tracking-widest mb-2">Quais dados coletamos</h2>
            <p>
              Coletamos apenas o que você informa voluntariamente no formulário de solicitação de reserva: nome,
              telefone, data e horário desejados, número de pessoas, tipo de experiência (salão, sushi bar, omakase
              ou comemoração) e, se você quiser, uma observação sobre o atendimento. Evite informar dados de saúde,
              documentos ou informações financeiras nesse campo. Para necessidades específicas, fale diretamente com a equipe. Não pedimos
              e-mail, documento, endereço residencial nem dados de pagamento — reservas não envolvem cobrança online.
            </p>
          </section>

          <section>
            <h2 className="text-[#E2E580] text-xs uppercase tracking-widest mb-2">Para que usamos esses dados</h2>
            <p>
              Única finalidade: viabilizar e confirmar sua reserva. Sua solicitação é registrada em nosso sistema e
              nossa equipe entra em contato — geralmente por WhatsApp — para confirmar a mesa. Não usamos seus dados
              para envio de propaganda, não fazemos análise de perfil, e não compartilhamos com terceiros para fins
              comerciais.
            </p>
          </section>

          <section>
            <h2 className="text-[#E2E580] text-xs uppercase tracking-widest mb-2">Base legal</h2>
            <p>
              Usamos os dados necessários aos <strong className="text-[#FFF6E6]">procedimentos para a reserva solicitada por você</strong>,
              conforme art. 7º, V da Lei Geral de
              Proteção de Dados (Lei 13.709/2018).
            </p>
          </section>

          <section>
            <h2 className="text-[#E2E580] text-xs uppercase tracking-widest mb-2">Com quem compartilhamos</h2>
            <p>
              Seus dados de reserva ficam no nosso banco de dados e são vistos apenas pela equipe responsável por
              atendimento e reservas. Não vendemos, alugamos ou compartilhamos seus dados com terceiros para
              publicidade. Imagens do cardápio (não dados de clientes) ficam hospedadas em um provedor de imagens
              (Cloudinary) apenas para exibição do site.
            </p>
            <p className="mt-2">
              Provedores de hospedagem e banco de dados processam informações para manter o serviço.
              Ao carregar fontes e imagens externas, serviços como Google Fonts, Unsplash e Cloudinary
              recebem informações técnicas da conexão, como endereço IP. Ao abrir links de WhatsApp,
              Instagram, Google Maps ou Uber, aplicam-se também as políticas desses serviços.
            </p>
          </section>

          <section>
            <h2 className="text-[#E2E580] text-xs uppercase tracking-widest mb-2">Por quanto tempo guardamos</h2>
            <p>
              Mantemos os dados da reserva pelo tempo necessário para o atendimento e por um período adicional
              razoável para fins administrativos e de eventual esclarecimento sobre o atendimento prestado. Você
              pode pedir a exclusão a qualquer momento — veja "Seus direitos" abaixo.
            </p>
          </section>

          <section>
            <h2 className="text-[#E2E580] text-xs uppercase tracking-widest mb-2">Cookies</h2>
            <p>
              O site público não usa cookies de rastreamento, analytics ou publicidade. Um cookie técnico de sessão
              é usado apenas na área administrativa interna (login da equipe do restaurante), não afeta visitantes
              comuns do site.
            </p>
          </section>

          <section>
            <h2 className="text-[#E2E580] text-xs uppercase tracking-widest mb-2">Seus direitos</h2>
            <p>Conforme a LGPD, você pode a qualquer momento solicitar:</p>
            <ul className="list-disc list-inside mt-2 space-y-1">
              <li>Confirmação de que tratamos seus dados e acesso a eles;</li>
              <li>Correção de dados incompletos ou desatualizados;</li>
              <li>Exclusão ou anonimização, observadas as hipóteses legais de conservação;</li>
              <li>Informação sobre com quem compartilhamos seus dados.</li>
            </ul>
            <p className="mt-2">
              Para exercer qualquer um desses direitos, fale conosco pelo WhatsApp{' '}
              <a href={RESTAURANT_INFO.contact.whatsappUrl} className="text-[#E2E580] hover:underline">
                {RESTAURANT_INFO.contact.phoneDisplay}
              </a>
              .
            </p>
          </section>

          <section>
            <h2 className="text-[#E2E580] text-xs uppercase tracking-widest mb-2">Segurança</h2>
            <p>
              Seus dados são armazenados em um banco de dados protegido, com acesso restrito à equipe autorizada e
              autenticação obrigatória para qualquer visualização administrativa.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
