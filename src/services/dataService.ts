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

// Cache em memória: compartilha requisições simultâneas e expira em 30 segundos.
const menuCache = new Map<string, { promise: Promise<unknown>; expires: number }>();
window.addEventListener('menu-updated', clearDataCache);
import.meta.hot?.dispose(() => window.removeEventListener('menu-updated', clearDataCache));

function cached<T>(key: string, fetchData: () => Promise<T>): Promise<T> {
  const existing = menuCache.get(key);
  if (existing && existing.expires > Date.now()) return existing.promise as Promise<T>;
  if (menuCache.size >= 100) menuCache.clear();
  const entry = { promise: Promise.resolve().then(fetchData), expires: Infinity };
  menuCache.set(key, entry);
  void entry.promise.then(() => { entry.expires = Date.now() + 30_000; }, () => {
    if (menuCache.get(key) === entry) menuCache.delete(key);
  });
  return entry.promise;
}

export function getCategories(): Promise<MenuCategory[]> {
  return cached('categories', async () => (await apiGetCategories()).map(c => ({
    id: c.slug, name: c.name, japaneseTitle: c.japaneseTitle ?? undefined,
    description: c.description ?? '',
  })));
}

export interface ProductPage {
  items: Product[];
  page: number;
  totalPages: number;
  total: number;
}

export function getProductsPage(category?: string, query?: string, page = 1): Promise<ProductPage> {
  const params = {
    category: category && category !== 'todos' ? category : undefined,
    search: query?.trim() || undefined,
    page, pageSize: 12,
  };
  return cached(JSON.stringify(params), async () => {
    const result = await apiGetProducts(params);
    return { ...result, items: result.items.map(p => ({
      id: p.id, name: p.name, slug: p.slug, category: p.categorySlug,
      japaneseName: p.japaneseName ?? undefined, description: p.description,
      price: formatPrice(p.priceCents, p.priceOnRequest),
      image: resolveProductImage(p.slug, p.images), featured: p.featured,
      available: true, tags: p.tag ? [p.tag] : [], pairing: p.pairing ?? undefined,
    })) };
  });
}

export function getFeaturedProducts(): Promise<FeaturedDish[]> {
  return cached('featured', async () => {
    const result = await apiGetProducts({ featured: true, page: 1, pageSize: 10 });
    return result.items.map(p => ({
      id: p.id, title: p.name, japaneseTitle: p.japaneseName ?? undefined,
      subtitle: p.tag ?? '', description: p.description,
      image: resolveProductImage(p.slug, p.images), tag: p.tag ?? 'Destaque',
      pairing: p.pairing ?? '',
    }));
  });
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
  menuCache.clear();
}
