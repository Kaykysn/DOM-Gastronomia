import { describe, it, expect } from 'vitest';
import { 
  isValidCalendarDate,
  isDateTodayOrFuture,
  isWeekdayClosed,
  isTimeAllowed,
  isValidPhone,
  isValidGuestCount,
  isValidExperience,
  mapExperienceToEnum,
  validateReservation,
  EXPERIENCE_OPTIONS,
  ALLOWED_TIMES,
} from '../utils/reservationRules.js';

describe('Reservation Rules - Data Validation', () => {
  describe('isValidCalendarDate', () => {
    it('should accept valid dates', () => {
      expect(isValidCalendarDate('2025-01-15')).toBe(true);
      expect(isValidCalendarDate('2024-02-29')).toBe(true); // leap year
      expect(isValidCalendarDate('2025-12-31')).toBe(true);
    });

    it('should reject invalid dates', () => {
      expect(isValidCalendarDate('2025-02-30')).toBe(false); // Feb 30 doesn't exist
      expect(isValidCalendarDate('2025-04-31')).toBe(false); // Apr 31 doesn't exist
      expect(isValidCalendarDate('2025-13-01')).toBe(false); // Invalid month
      expect(isValidCalendarDate('2025-00-01')).toBe(false); // Invalid month
      expect(isValidCalendarDate('2025-01-00')).toBe(false); // Invalid day
      expect(isValidCalendarDate('2025-1-1')).toBe(false); // Wrong format
      expect(isValidCalendarDate('invalid')).toBe(false);
    });
  });

  describe('isWeekdayClosed', () => {
    it('should return true for Mondays', () => {
      // 2025-01-06 is a Monday
      expect(isWeekdayClosed('2025-01-06')).toBe(true);
      // 2025-01-13 is a Monday
      expect(isWeekdayClosed('2025-01-13')).toBe(true);
    });

    it('should return false for other days', () => {
      expect(isWeekdayClosed('2025-01-07')).toBe(false); // Tuesday
      expect(isWeekdayClosed('2025-01-08')).toBe(false); // Wednesday
      expect(isWeekdayClosed('2025-01-09')).toBe(false); // Thursday
      expect(isWeekdayClosed('2025-01-10')).toBe(false); // Friday
      expect(isWeekdayClosed('2025-01-11')).toBe(false); // Saturday
      expect(isWeekdayClosed('2025-01-12')).toBe(false); // Sunday
    });
  });

  describe('isTimeAllowed', () => {
    it('should accept allowed times', () => {
      ALLOWED_TIMES.forEach((time: string) => {
        expect(isTimeAllowed(time)).toBe(true);
      });
    });

    it('should reject disallowed times', () => {
      expect(isTimeAllowed('18:00')).toBe(false);
      expect(isTimeAllowed('23:00')).toBe(false);
      expect(isTimeAllowed('17:30')).toBe(false);
      expect(isTimeAllowed('invalid')).toBe(false);
    });
  });

  describe('isValidPhone', () => {
    it('should accept valid Brazilian phones', () => {
      expect(isValidPhone('11999999999')).toBe(true); // 11 digits
      expect(isValidPhone('21988887777')).toBe(true);
      expect(isValidPhone('(11) 99999-9999')).toBe(true); // with formatting
      expect(isValidPhone('+55 11 99999-9999')).toBe(true);
    });

    it('should reject invalid phones', () => {
      expect(isValidPhone('123')).toBe(false); // too short
      expect(isValidPhone('12345678901234')).toBe(false); // too long
      expect(isValidPhone('abcdefghij')).toBe(false);
      expect(isValidPhone('')).toBe(false);
    });
  });

  describe('isValidGuestCount', () => {
    it('should accept valid guest counts', () => {
      expect(isValidGuestCount(1)).toBe(true);
      expect(isValidGuestCount(10)).toBe(true);
      expect(isValidGuestCount(20)).toBe(true);
    });

    it('should reject invalid guest counts', () => {
      expect(isValidGuestCount(0)).toBe(false);
      expect(isValidGuestCount(21)).toBe(false);
      expect(isValidGuestCount(1.5)).toBe(false);
      expect(isValidGuestCount(-1)).toBe(false);
    });
  });

  describe('isValidExperience', () => {
    it('should accept valid experiences', () => {
      EXPERIENCE_OPTIONS.forEach((opt) => {
        expect(isValidExperience(opt.value)).toBe(true);
      });
    });

    it('should reject invalid experiences', () => {
      expect(isValidExperience('balcao-sushi')).toBe(false);
      expect(isValidExperience('terraco')).toBe(false);
      expect(isValidExperience('chef-table')).toBe(false);
      expect(isValidExperience('invalid')).toBe(false);
    });
  });

  describe('mapExperienceToEnum', () => {
    it('should map correctly', () => {
      expect(mapExperienceToEnum('salao')).toBe('SALAO');
      expect(mapExperienceToEnum('sushi-bar')).toBe('SUSHI_BAR');
      expect(mapExperienceToEnum('omakase')).toBe('OMAKASE');
      expect(mapExperienceToEnum('comemoracao')).toBe('COMEMORACAO');
    });
  });
});

describe('validateReservation', () => {
  // Use a date that's definitely in the future (first Wednesday of 2030)
  const futureDate = '2030-01-02'; // Wednesday
  const validBase = {
    name: 'João Silva',
    phone: '11999999999',
    date: futureDate,
    time: '19:30',
    guests: 2,
    experience: 'salao' as const,
    notes: 'Teste',
  };

  it('should pass with valid data', () => {
    const result = validateReservation(validBase);
    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it('should reject short name', () => {
    const result = validateReservation({ ...validBase, name: 'J' });
    expect(result.valid).toBe(false);
    expect(result.errors.some(e => e.includes('Nome'))).toBe(true);
  });

  it('should reject long name', () => {
    const result = validateReservation({ ...validBase, name: 'A'.repeat(121) });
    expect(result.valid).toBe(false);
    expect(result.errors.some(e => e.includes('Nome'))).toBe(true);
  });

  it('should reject name with forbidden chars', () => {
    const result = validateReservation({ ...validBase, name: 'João <>' });
    expect(result.valid).toBe(false);
    expect(result.errors.some(e => e.includes('caracteres'))).toBe(true);
  });

  it('should reject invalid phone', () => {
    const result = validateReservation({ ...validBase, phone: '123' });
    expect(result.valid).toBe(false);
    expect(result.errors.some(e => e.includes('Telefone'))).toBe(true);
  });

  it('should reject past date', () => {
    const pastDate = '2020-01-01';
    const result = validateReservation({ ...validBase, date: pastDate });
    expect(result.valid).toBe(false);
    expect(result.errors.some(e => e.includes('passado'))).toBe(true);
  });

  it('should reject Monday', () => {
    // First Monday of 2030
    const monday = '2030-01-07'; // Monday
    const result = validateReservation({ ...validBase, date: monday });
    expect(result.valid).toBe(false);
    expect(result.errors.some(e => e.includes('segundas'))).toBe(true);
  });

  it('should reject invalid time', () => {
    const result = validateReservation({ ...validBase, time: '18:00' });
    expect(result.valid).toBe(false);
    expect(result.errors.some(e => e.includes('Horário'))).toBe(true);
  });

  it('should reject guest count out of bounds', () => {
    const result = validateReservation({ ...validBase, guests: 0 });
    expect(result.valid).toBe(false);
    expect(result.errors.some(e => e.includes('Quantidade'))).toBe(true);

    const result2 = validateReservation({ ...validBase, guests: 21 });
    expect(result2.valid).toBe(false);
  });

  it('should reject invalid experience', () => {
    const result = validateReservation({ ...validBase, experience: 'invalido' as any });
    expect(result.valid).toBe(false);
    expect(result.errors.some(e => e.includes('Experiência'))).toBe(true);
  });

  it('should reject long notes', () => {
    const result = validateReservation({ ...validBase, notes: 'A'.repeat(501) });
    expect(result.valid).toBe(false);
    expect(result.errors.some(e => e.includes('Observações'))).toBe(true);
  });

  it('should accept valid optional notes', () => {
    const result = validateReservation({ ...validBase, notes: 'Comemoração de aniversário' });
    expect(result.valid).toBe(true);
  });

  it('should accept all four valid experiences', () => {
    for (const exp of EXPERIENCE_OPTIONS) {
      const result = validateReservation({ ...validBase, experience: exp.value });
      expect(result.valid).toBe(true);
    }
  });
});