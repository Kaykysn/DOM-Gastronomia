/**
 * Utilitários de Segurança e Sanitização de Dados
 * Não expõe segredos, valida entradas e sanitiza texto contra injeção e XSS.
 */

export function sanitizeString(input: string): string {
  if (!input) return '';
  return input
    .replace(/[<>]/g, '') // remove tags básicas
    .trim()
    .slice(0, 500); // limite de tamanho seguro
}

export function validatePhone(phone: string): boolean {
  // Aceita formatos brasileiros comuns: (XX) 9XXXX-XXXX ou números puros
  const cleaned = phone.replace(/\D/g, '');
  return cleaned.length >= 10 && cleaned.length <= 13;
}

export function validateGuestCount(guests: number): number {
  if (isNaN(guests) || guests < 1) return 1;
  if (guests > 20) return 20; // limite de segurança para reserva padrão
  return Math.floor(guests);
}
