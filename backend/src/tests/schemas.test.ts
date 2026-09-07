import { describe, it, expect } from 'vitest';
import { 
  createReservationSchema,
  loginSchema,
  categorySchema,
  updateCategorySchema,
  productSchema,
  updateProductSchema,
} from '../validation/schemas.js';

describe('Validation Schemas', () => {
  // Use a date that's definitely in the future
  const futureDate = '2030-01-02'; // Wednesday
  const validData = {
    name: 'João Silva',
    phone: '11999999999',
    date: futureDate,
    time: '19:30',
    guests: 2,
    experience: 'salao',
    notes: 'Teste',
  };

  describe('createReservationSchema', () => {
    it('should pass with valid data', () => {
      const result = createReservationSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it('should transform phone to digits only', () => {
      const result = createReservationSchema.safeParse({
        ...validData,
        phone: '(11) 99999-9999',
      });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.phone).toBe('11999999999');
      }
    });

    it('should reject short name', () => {
      const result = createReservationSchema.safeParse({ ...validData, name: 'J' });
      expect(result.success).toBe(false);
    });

    it('should reject long name', () => {
      const result = createReservationSchema.safeParse({ ...validData, name: 'A'.repeat(121) });
      expect(result.success).toBe(false);
    });

    it('should reject name with forbidden chars', () => {
      const result = createReservationSchema.safeParse({ ...validData, name: 'João <>' });
      expect(result.success).toBe(false);
    });

    it('should reject invalid phone', () => {
      const result = createReservationSchema.safeParse({ ...validData, phone: '123' });
      expect(result.success).toBe(false);
    });

    it('should reject invalid date format', () => {
      const result = createReservationSchema.safeParse({ ...validData, date: '15/01/2025' });
      expect(result.success).toBe(false);
    });

    it('should reject invalid time format', () => {
      const result = createReservationSchema.safeParse({ ...validData, time: '7:30' });
      expect(result.success).toBe(false);
    });

    it('should reject guest count out of bounds', () => {
      const result = createReservationSchema.safeParse({ ...validData, guests: 0 });
      expect(result.success).toBe(false);

      const result2 = createReservationSchema.safeParse({ ...validData, guests: 21 });
      expect(result2.success).toBe(false);
    });

    it('should reject invalid experience', () => {
      const result = createReservationSchema.safeParse({ ...validData, experience: 'invalido' });
      expect(result.success).toBe(false);
    });

    it('should reject extra fields', () => {
      const result = createReservationSchema.safeParse({ ...validData, extraField: 'test' });
      expect(result.success).toBe(false);
    });

    it('should default experience to salao', () => {
      const { experience, ...dataWithoutExp } = validData;
      const result = createReservationSchema.safeParse(dataWithoutExp);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.experience).toBe('salao');
      }
    });

    it('should default notes to empty string', () => {
      const { notes, ...dataWithoutNotes } = validData;
      const result = createReservationSchema.safeParse(dataWithoutNotes);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.notes).toBe('');
      }
    });
  });

  describe('loginSchema', () => {
    it('should pass with valid credentials', () => {
      const result = loginSchema.safeParse({
        email: 'admin@test.com',
        password: 'senha123456',
      });
      expect(result.success).toBe(true);
    });

    it('should reject invalid email', () => {
      const result = loginSchema.safeParse({
        email: 'invalid-email',
        password: 'senha123456',
      });
      expect(result.success).toBe(false);
    });

    it('should reject short password', () => {
      const result = loginSchema.safeParse({
        email: 'admin@test.com',
        password: '123',
      });
      expect(result.success).toBe(false);
    });

    it('should trim email', () => {
      const result = loginSchema.safeParse({
        email: '  admin@test.com  ',
        password: 'senha123456',
      });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.email).toBe('admin@test.com');
      }
    });
  });

  describe('categorySchema', () => {
    it('should pass with valid data', () => {
      const result = categorySchema.safeParse({
        name: 'Entradas',
        slug: 'entradas',
        description: 'Pratos de entrada',
        japaneseTitle: '前菜',
        sortOrder: 1,
        active: true,
      });
      expect(result.success).toBe(true);
    });

    it('should reject invalid slug', () => {
      const result = categorySchema.safeParse({
        name: 'Entradas',
        slug: 'Entradas', // uppercase not allowed
      });
      expect(result.success).toBe(false);
    });

    it('should reject empty name', () => {
      const result = categorySchema.safeParse({
        name: '',
        slug: 'entradas',
      });
      expect(result.success).toBe(false);
    });

    it('should default sortOrder to 0', () => {
      const result = categorySchema.safeParse({
        name: 'Entradas',
        slug: 'entradas',
      });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.sortOrder).toBe(0);
      }
    });

    it('should default active to true', () => {
      const result = categorySchema.safeParse({
        name: 'Entradas',
        slug: 'entradas',
      });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.active).toBe(true);
      }
    });
  });

  describe('updateCategorySchema', () => {
    it('should allow partial updates', () => {
      const result = updateCategorySchema.safeParse({
        name: 'Novo Nome',
      });
      expect(result.success).toBe(true);
    });

    it('should reject empty update', () => {
      const result = updateCategorySchema.safeParse({});
      expect(result.success).toBe(false);
    });
  });

  describe('productSchema', () => {
    const validProduct = {
      categoryId: 'clx1234567890abcdef',
      name: 'Niguiri de Salmão',
      slug: 'niguiri-salmao',
      description: 'Salmão fresco com arroz',
      priceCents: 4500,
      priceOnRequest: false,
      pairing: 'Sake',
      tag: 'Destaque',
      featured: true,
      active: true,
      sortOrder: 1,
    };

    it('should pass with valid data and priceCents', () => {
      const result = productSchema.safeParse(validProduct);
      expect(result.success).toBe(true);
    });

    it('should pass with priceOnRequest instead of priceCents', () => {
      const result = productSchema.safeParse({
        ...validProduct,
        priceCents: null,
        priceOnRequest: true,
      });
      expect(result.success).toBe(true);
    });

    it('should reject missing both priceCents and priceOnRequest', () => {
      const result = productSchema.safeParse({
        ...validProduct,
        priceCents: null,
        priceOnRequest: false,
      });
      expect(result.success).toBe(false);
    });

    it('should reject invalid slug', () => {
      const result = productSchema.safeParse({
        ...validProduct,
        slug: 'Niguiri Salmão', // spaces and uppercase
      });
      expect(result.success).toBe(false);
    });

    it('should reject empty name', () => {
      const result = productSchema.safeParse({
        ...validProduct,
        name: '',
      });
      expect(result.success).toBe(false);
    });

    it('should reject invalid categoryId', () => {
      const result = productSchema.safeParse({
        ...validProduct,
        categoryId: '../invalid-id',
      });
      expect(result.success).toBe(false);
    });

    it('should default featured to false', () => {
      const { featured, ...data } = validProduct;
      const result = productSchema.safeParse(data);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.featured).toBe(false);
      }
    });

    it('should default active to true', () => {
      const { active, ...data } = validProduct;
      const result = productSchema.safeParse(data);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.active).toBe(true);
      }
    });

    it('should default sortOrder to 0', () => {
      const { sortOrder, ...data } = validProduct;
      const result = productSchema.safeParse(data);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.sortOrder).toBe(0);
      }
    });
  });

  describe('updateProductSchema', () => {
    it('should allow partial updates', () => {
      const result = updateProductSchema.safeParse({
        name: 'Novo Nome',
        priceCents: 5000,
      });
      expect(result.success).toBe(true);
    });

    it('should reject empty update', () => {
      const result = updateProductSchema.safeParse({});
      expect(result.success).toBe(false);
    });
  });
});
