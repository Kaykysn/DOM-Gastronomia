import { RESTAURANT_INFO, WEEKLY_SCHEDULE, getLiveRestaurantStatus } from '../data/restaurantData';
import { FAQ_ITEMS } from '../data/faqData';
import type { Product, MenuCategory, FeaturedDish, ScheduleDay, FaqItem, ReservationFormData } from '../types';
import { sanitizeString, validatePhone, validateGuestCount } from '../utils/validation';
import {
  getCategories as apiGetCategories,
  getProducts as apiGetProducts,
  createReservation as apiCreateReservation,
} from './api';
import { resolveProductImage } from '../utils/productImage';

/**
 * Camada de Acesso a Dados (Data Access Layer)
 * 
 * Desacopla a interface visual dos dados concretos.
 * Agora conecta à API real do backend.
 */

// Cache simples em memória para evitar requisições repetidas
const categoryCache = new Map<string, MenuCategory[]>();
const productCache = new Map<string, Product[]>();
window.addEventListener('menu-updated', clearDataCache);
import.meta.hot?.dispose(() => window.removeEventListener('menu-updated', clearDataCache));
let cacheExpiresAt = 0;
function refreshExpiredCache() {
  if (Date.now() >= cacheExpiresAt) {
    categoryCache.clear(); productCache.clear();
    cacheExpiresAt = Date.now() + 30_000;
  }
  if (productCache.size >= 100) productCache.clear();
}

function cacheKey(params: Record<string, unknown>): string {
  return JSON.stringify(params);
}

// ===== CARDÁPIO =====

export async function getCategories(): Promise<MenuCategory[]> {
  refreshExpiredCache();
  const cacheK = 'categories:all';
  if (categoryCache.has(cacheK)) {
    return categoryCache.get(cacheK)!;
  }
  
  try {
    const apiCategories = await apiGetCategories();
    const categories: MenuCategory[] = apiCategories.map(c => ({
      id: c.slug,
      name: c.name,
      japaneseTitle: c.japaneseTitle ?? undefined,
      description: c.description ?? '',
    }));
    categoryCache.set(cacheK, categories);
    return categories;
  } catch (error) { throw error; }
}

export async function getProducts(category?: string, query?: string): Promise<Product[]> {
  refreshExpiredCache();
  const params = {
    category: category && category !== 'todos' ? category : undefined,
    search: query?.trim() || undefined,
    page: 1,
    pageSize: 50,
  };
  
  const cacheK = cacheKey(params);
  if (productCache.has(cacheK)) {
    return productCache.get(cacheK)!;
  }
  
  try {
    const result = await apiGetProducts(params);
    const items = [...result.items];
    for (let page = 2; page <= result.totalPages; page++) {
      const next = await apiGetProducts({ ...params, page });
      items.push(...next.items);
      if (!next.items.length) break;
    }
    const products: Product[] = items.map(p => ({
      id: p.id,
      name: p.name,
      slug: p.slug,
      category: p.categorySlug,
      japaneseName: p.japaneseName ?? undefined,
      description: p.description,
      price: formatPrice(p.priceCents, p.priceOnRequest),
      image: resolveProductImage(p.slug, p.images),
      featured: p.featured,
      available: true,
      tags: p.tag ? [p.tag] : [],
      pairing: p.pairing ?? undefined,
    }));
    productCache.set(cacheK, products);
    return products;
  } catch (error) { throw error; }
}

export async function getFeaturedProducts(): Promise<FeaturedDish[]> {
  try {
    // Para destaques, buscamos produtos com featured=true
    const result = await apiGetProducts({ featured: true, page: 1, pageSize: 10 });
    return result.items.map(p => ({
      id: p.id,
      title: p.name,
      japaneseTitle: p.japaneseName ?? undefined,
      subtitle: p.tag ?? '',
      description: p.description,
      image: resolveProductImage(p.slug, p.images),
      tag: p.tag ?? 'Destaque',
      pairing: p.pairing ?? '',
    }));
  } catch (error) { throw error; }
}

// ===== INFO DO RESTAURANTE =====

export async function getRestaurantInfo() {
  return Promise.resolve({ ...RESTAURANT_INFO });
}

export async function getOpeningHours(): Promise<ScheduleDay[]> {
  return Promise.resolve([...WEEKLY_SCHEDULE]);
}

export async function getFaqItems(): Promise<FaqItem[]> {
  return Promise.resolve([...FAQ_ITEMS]);
}

export function getCurrentLiveStatus() {
  return getLiveRestaurantStatus();
}

// ===== RESERVAS =====

export async function submitReservationRequest(formData: ReservationFormData): Promise<{
  success: boolean;
  message: string;
  sanitizedData: ReservationFormData;
}> {
  // Valida e sanitiza todos os campos antes de processar
  const sanitizedName = sanitizeString(formData.name);
  const sanitizedPhone = sanitizeString(formData.phone);
  const sanitizedDate = sanitizeString(formData.date);
  const sanitizedTime = sanitizeString(formData.time);
  const sanitizedGuests = validateGuestCount(formData.guests);
  const sanitizedNotes = sanitizeString(formData.notes || '');

  if (!sanitizedName || sanitizedName.length < 2) {
    return {
      success: false,
      message: 'Nome do titular inválido.',
      sanitizedData: formData,
    };
  }

  if (!validatePhone(sanitizedPhone)) {
    return {
      success: false,
      message: 'Telefone para confirmação inválido.',
      sanitizedData: formData,
    };
  }

  const cleanData: ReservationFormData = {
    name: sanitizedName,
    phone: sanitizedPhone,
    date: sanitizedDate,
    time: sanitizedTime,
    guests: sanitizedGuests,
    experience: formData.experience || 'salao',
    notes: sanitizedNotes,
  };

  try {
    const response = await apiCreateReservation({
      name: cleanData.name,
      phone: cleanData.phone,
      date: cleanData.date,
      time: cleanData.time,
      guests: cleanData.guests,
      experience: cleanData.experience as 'salao' | 'sushi-bar' | 'omakase' | 'comemoracao',
      notes: cleanData.notes,
    });
    
    return {
      success: true,
      message: response.message,
      sanitizedData: cleanData,
    };
  } catch (error) {
    if (error instanceof Error && 'status' in error) {
      const apiError = error as { status: number; message: string; details?: unknown };
      if (apiError.status === 400) {
        return {
          success: false,
          message: apiError.message,
          sanitizedData: formData,
        };
      }
      if (apiError.status === 429) {
        return {
          success: false,
          message: 'Muitas tentativas. Tente novamente em instantes.',
          sanitizedData: formData,
        };
      }
    }
    return {
      success: false,
      message: 'Erro ao registrar solicitação. Tente novamente ou entre em contato pelo WhatsApp.',
      sanitizedData: formData,
    };
  }
}

// Helper para formatar preço
function formatPrice(priceCents: number | null, priceOnRequest: boolean): string {
  if (priceOnRequest || priceCents === null || priceCents === undefined) {
    return 'Sob consulta';
  }
  const reais = (priceCents / 100).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
  return reais;
}

// Função para limpar cache (útil após mutações admin)
export function clearDataCache(): void {
  categoryCache.clear();
  productCache.clear();
}
