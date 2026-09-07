// Regras centralizadas de reserva — compartilhadas entre frontend e backend
// Timezone operacional do restaurante
export const RESTAURANT_TIMEZONE = 'America/Sao_Paulo';

// Experiências canônicas (valores do frontend → enum do banco)
export const EXPERIENCE_OPTIONS = [
  { value: 'salao', label: 'Salão Principal', description: 'Mesas confortáveis com luz intimista de lanternas e ambiente climatizado.' },
  { value: 'sushi-bar', label: 'Balcão do Sushi Bar', description: 'Acompanhe a precisão dos cortes e o ritual do sushiman de perto.' },
  { value: 'omakase', label: 'Degustação Especial', description: 'Seleção harmonizada de criações quentes e frias da noite.' },
  { value: 'comemoracao', label: 'Comemoração / Encontro', description: 'Mesa preparada para aniversários, brindes ou ocasiões reservadas.' },
] as const;

export type ExperienceValue = typeof EXPERIENCE_OPTIONS[number]['value'];

// Horários permitidos (formato HH:mm)
export const ALLOWED_TIMES = [
  '18:30', '19:00', '19:30', '20:00', '20:30',
  '21:00', '21:30', '22:00', '22:30'
] as const;

export type AllowedTime = typeof ALLOWED_TIMES[number];

// Dias da semana em que o restaurante está ABERTO (0 = Domingo, 1 = Segunda, ..., 6 = Sábado)
// Segunda-feira (1) é o dia de descanso
export const CLOSED_WEEKDAYS = [1] as const; // Segunda-feira

// Limites
export const MIN_GUESTS = 1;
export const MAX_GUESTS = 20;
export const MAX_NAME_LENGTH = 120;
export const MIN_NAME_LENGTH = 2;
export const MAX_NOTES_LENGTH = 500;
export const PHONE_MIN_DIGITS = 10;
export const PHONE_MAX_DIGITS = 13;

// Obter data atual no timezone do restaurante
export function getNowInRestaurantTZ(): Date {
  // Cria uma data no timezone do restaurante
  const now = new Date();
  const tzOffset = getTimezoneOffset(RESTAURANT_TIMEZONE);
  return new Date(now.getTime() + tzOffset);
}

// Obter offset do timezone em milissegundos
function getTimezoneOffset(timezone: string): number {
  const now = new Date();
  const utcDate = new Date(now.toLocaleString('en-US', { timeZone: 'UTC' }));
  const tzDate = new Date(now.toLocaleString('en-US', { timeZone: timezone }));
  return tzDate.getTime() - utcDate.getTime();
}

// Verificar se uma data é válida (não é 30 de fevereiro, etc.)
export function isValidCalendarDate(dateStr: string): boolean {
  const match = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return false;
  
  const yearStr = match[1];
  const monthStr = match[2];
  const dayStr = match[3];
  if (!yearStr || !monthStr || !dayStr) return false;
  
  const year = parseInt(yearStr, 10);
  const month = parseInt(monthStr, 10);
  const day = parseInt(dayStr, 10);
  
  // Verificar mês válido
  if (month < 1 || month > 12) return false;
  
  // Garantir que month - 1 é um índice válido para o array
  const monthIndex = month - 1;
  if (monthIndex < 0 || monthIndex >= 12) return false;
  
  // Dias por mês (considerando ano bissexto para fevereiro)
  const daysInMonth: number[] = [31, isLeapYear(year) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  
  const maxDay = daysInMonth[monthIndex];
  if (maxDay === undefined) return false;
  
  return day >= 1 && day <= maxDay;
}

function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || (year % 400 === 0);
}

// Verificar se a data é hoje ou futura no timezone do restaurante
export function isDateTodayOrFuture(dateStr: string): boolean {
  if (!isValidCalendarDate(dateStr)) return false;
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: RESTAURANT_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date());
  const value = (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value;
  const year = value('year');
  const month = value('month');
  const day = value('day');
  if (!year || !month || !day) return false;
  const todayStr = `${year}-${month}-${day}`;
  
  return dateStr >= todayStr;
}

// Verificar se o dia da semana está fechado
export function isWeekdayClosed(dateStr: string): boolean {
  if (!isValidCalendarDate(dateStr)) return false;
  
  const parts = dateStr.split('-');
  const year = Number(parts[0]);
  const month = Number(parts[1]);
  const day = Number(parts[2]);
  if (Number.isNaN(year) || Number.isNaN(month) || Number.isNaN(day)) return false;
  
  // UTC evita que o fuso horário do servidor altere o dia da semana.
  const weekday = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
  
  return CLOSED_WEEKDAYS.includes(weekday as 1);
}

// Verificar se o horário é permitido
export function isTimeAllowed(timeStr: string): boolean {
  return ALLOWED_TIMES.includes(timeStr as AllowedTime);
}

// Normalizar telefone (apenas dígitos)
export function normalizePhone(phone: string): string {
  return phone.replace(/\D/g, '');
}

// Validar telefone normalizado
export function isValidPhone(phone: string): boolean {
  const normalized = normalizePhone(phone);
  return normalized.length >= PHONE_MIN_DIGITS && normalized.length <= PHONE_MAX_DIGITS;
}

// Validar quantidade de pessoas
export function isValidGuestCount(guests: number): boolean {
  return Number.isInteger(guests) && guests >= MIN_GUESTS && guests <= MAX_GUESTS;
}

// Validar experiência
export function isValidExperience(experience: string): experience is ExperienceValue {
  return EXPERIENCE_OPTIONS.some(opt => opt.value === experience);
}

// Converter experiência do frontend para enum do banco
export function mapExperienceToEnum(experience: ExperienceValue): 'SALAO' | 'SUSHI_BAR' | 'OMAKASE' | 'COMEMORACAO' {
  const map: Record<ExperienceValue, 'SALAO' | 'SUSHI_BAR' | 'OMAKASE' | 'COMEMORACAO'> = {
    'salao': 'SALAO',
    'sushi-bar': 'SUSHI_BAR',
    'omakase': 'OMAKASE',
    'comemoracao': 'COMEMORACAO',
  };
  return map[experience];
}

// Converter enum do banco para valor do frontend
export function mapEnumToExperience(enumValue: 'SALAO' | 'SUSHI_BAR' | 'OMAKASE' | 'COMEMORACAO'): ExperienceValue {
  const map: Record<'SALAO' | 'SUSHI_BAR' | 'OMAKASE' | 'COMEMORACAO', ExperienceValue> = {
    'SALAO': 'salao',
    'SUSHI_BAR': 'sushi-bar',
    'OMAKASE': 'omakase',
    'COMEMORACAO': 'comemoracao',
  };
  return map[enumValue];
}

// Validação completa de reserva
export interface ReservationValidationResult {
  valid: boolean;
  errors: string[];
}

export function validateReservation(data: {
  name: string;
  phone: string;
  date: string;
  time: string;
  guests: number;
  experience: string;
  notes?: string;
}): ReservationValidationResult {
  const errors: string[] = [];
  
  // Nome
  const trimmedName = data.name.trim();
  if (trimmedName.length < MIN_NAME_LENGTH) {
    errors.push(`Nome deve ter pelo menos ${MIN_NAME_LENGTH} caracteres.`);
  }
  if (trimmedName.length > MAX_NAME_LENGTH) {
    errors.push(`Nome deve ter no máximo ${MAX_NAME_LENGTH} caracteres.`);
  }
  if (/[<>]/.test(trimmedName)) {
    errors.push('Nome contém caracteres não permitidos.');
  }
  
  // Telefone
  if (!isValidPhone(data.phone)) {
    errors.push('Telefone inválido. Use formato com DDD (ex: 22999999999).');
  }
  
  // Data
  if (!isValidCalendarDate(data.date)) {
    errors.push('Data inválida (ex: 30 de fevereiro não existe).');
  } else if (!isDateTodayOrFuture(data.date)) {
    errors.push('Data não pode ser no passado.');
  } else if (isWeekdayClosed(data.date)) {
    errors.push('O restaurante não funciona às segundas-feiras.');
  }
  
  // Horário
  if (!isTimeAllowed(data.time)) {
    errors.push('Horário não disponível para reserva online.');
  }
  
  const localParts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(new Date());
  const part = (type: string) => localParts.find(item => item.type === type)?.value ?? '';
  const localDate = part('year') + '-' + part('month') + '-' + part('day');
  const localTime = part('hour') + ':' + part('minute');
  if (data.date === localDate && data.time <= localTime) {
    errors.push('Este horário já passou. Escolha um horário futuro.');
  }

  // Pessoas
  if (!isValidGuestCount(data.guests)) {
    errors.push(`Quantidade deve ser entre ${MIN_GUESTS} e ${MAX_GUESTS} pessoas.`);
  }
  
  // Experiência
  if (!isValidExperience(data.experience)) {
    errors.push('Experiência selecionada não é válida.');
  }
  
  // Observações
  if (data.notes && data.notes.trim().length > MAX_NOTES_LENGTH) {
    errors.push(`Observações devem ter no máximo ${MAX_NOTES_LENGTH} caracteres.`);
  }
  
  return {
    valid: errors.length === 0,
    errors,
  };
}
