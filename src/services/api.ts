// Cliente da API do backend para o frontend
// Usa VITE_API_BASE_URL configurado no build

const configuredApiUrl = import.meta.env.VITE_API_BASE_URL as string | undefined;
const API_BASE_URL = (configuredApiUrl || (import.meta.env.PROD ? window.location.origin : 'http://localhost:3333')).replace(/\/$/, '');

type ParamsRecord = Record<string, string | number | boolean | undefined | null>;

interface RequestOptions extends RequestInit {
  params?: ParamsRecord;
}

function buildUrl(endpoint: string, params?: ParamsRecord): string {
  const url = new URL(`${API_BASE_URL}${endpoint}`);
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        url.searchParams.append(key, String(value));
      }
    });
  }
  return url.toString();
}

async function request<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
  const { params, headers, ...fetchOptions } = options;
  
  const url = buildUrl(endpoint, params);
  
  const requestHeaders = new Headers(headers);
  if (fetchOptions.body && !(fetchOptions.body instanceof FormData)) {
    requestHeaders.set('Content-Type', 'application/json');
  }
  // GET do cardápio tolera a inicialização do servidor gratuito. Escritas não são repetidas.
  const isMenuRead = endpoint.startsWith('/api/menu/') && (!fetchOptions.method || fetchOptions.method === 'GET');
  const timeout = AbortSignal.timeout(isMenuRead ? 75_000 : fetchOptions.body instanceof FormData ? 60_000 : 15_000);
  let response: Response;
  try {
    response = await fetch(url, {
      ...fetchOptions,
      signal: fetchOptions.signal ? AbortSignal.any([fetchOptions.signal, timeout]) : timeout,
      headers: requestHeaders,
      credentials: endpoint.startsWith('/api/admin/') ? 'include' : 'omit',
      cache: endpoint.startsWith('/api/admin/') ? 'no-store' : 'default',
    });
  } catch {
    throw new ApiError(0, 'Não foi possível conectar ao servidor. Tente novamente em instantes.');
  }
  
  if (!response.ok) {
    if (response.status === 401 && endpoint.startsWith('/api/admin/') && !endpoint.includes('/auth/')) {
      window.dispatchEvent(new Event('admin-session-expired'));
    }
    const errorData = await response.json().catch(() => ({}));
    throw new ApiError(response.status, errorData.error || 'Erro na requisição', errorData.details);
  }
  
  if (response.status === 204) {
    return undefined as T;
  }
  if (fetchOptions.method && fetchOptions.method !== 'GET' &&
      /^\/api\/admin\/(products|categories|images)(\/|$)/.test(endpoint)) {
    window.dispatchEvent(new Event('menu-updated'));
  }
  
  return response.json();
}

export class ApiError extends Error {
  status: number;
  details?: unknown;
  
  constructor(status: number, message: string, details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

// ===== CARDÁPIO PÚBLICO =====

export interface PublicCategory {
  id: string;
  name: string;
  slug: string;
  japaneseTitle: string | null;
  description: string | null;
  sortOrder: number;
}

export interface PublicProductImage {
  id: string;
  url: string;
  altText: string | null;
  sortOrder: number;
}

export interface PublicProduct {
  id: string;
  name: string;
  slug: string;
  categoryId: string;
  categorySlug: string;
  japaneseName: string | null;
  description: string;
  priceCents: number | null;
  priceOnRequest: boolean;
  pairing: string | null;
  tag: string | null;
  featured: boolean;
  sortOrder: number;
  images: PublicProductImage[];
}

export interface PaginatedProducts {
  items: PublicProduct[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export async function getCategories(): Promise<PublicCategory[]> {
  return request<PublicCategory[]>('/api/menu/categories');
}

export async function getProducts(params: {
  category?: string;
  search?: string;
  featured?: boolean;
  page?: number;
  pageSize?: number;
  sortBy?: 'sortOrder' | 'name' | 'createdAt';
  sortOrder?: 'asc' | 'desc';
} = {}): Promise<PaginatedProducts> {
  return request<PaginatedProducts>('/api/menu/products', { params: params as ParamsRecord });
}

export async function getProductBySlug(slug: string): Promise<PublicProduct | null> {
  try {
    return await request<PublicProduct>(`/api/menu/products/${slug}`);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      return null;
    }
    throw error;
  }
}

// ===== RESERVAS PÚBLICAS =====

export interface ReservationRequest {
  name: string;
  phone: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  guests: number;
  experience: 'salao' | 'sushi-bar' | 'omakase' | 'comemoracao';
  notes?: string;
}

export interface ReservationResponse {
  id: string;
  status: 'PENDENTE' | 'CONFIRMADA' | 'CANCELADA' | 'CONCLUIDA';
  message: string;
}

export async function createReservation(data: ReservationRequest): Promise<ReservationResponse> {
  return request<ReservationResponse>('/api/reservations', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

// ===== AUTENTICAÇÃO ADMIN =====

export interface AdminSession {
  email: string;
}

export async function adminLogin(email: string, password: string): Promise<AdminSession> {
  return request<AdminSession>('/api/admin/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export async function adminLogout(): Promise<void> {
  return request<void>('/api/admin/auth/logout', { method: 'POST' });
}

export async function adminMe(): Promise<AdminSession | null> {
  try {
    return await request<AdminSession>('/api/admin/auth/me');
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      return null;
    }
    throw error;
  }
}

export async function adminChangePassword(currentPassword: string, newPassword: string): Promise<void> {
  return request<void>('/api/admin/auth/change-password', {
    method: 'POST',
    body: JSON.stringify({ currentPassword, newPassword }),
  });
}

// ===== ADMIN - CATEGORIAS =====

export interface AdminCategory {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  japaneseTitle: string | null;
  sortOrder: number;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AdminCategoryInput {
  name: string;
  slug: string;
  description?: string | null;
  japaneseTitle?: string | null;
  sortOrder?: number;
  active?: boolean;
}

export async function adminListCategories(): Promise<AdminCategory[]> {
  return request<AdminCategory[]>('/api/admin/categories');
}

export async function adminCreateCategory(data: AdminCategoryInput): Promise<AdminCategory> {
  return request<AdminCategory>('/api/admin/categories', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function adminGetCategory(id: string): Promise<AdminCategory> {
  return request<AdminCategory>(`/api/admin/categories/${id}`);
}

export async function adminUpdateCategory(id: string, data: Partial<AdminCategoryInput>): Promise<AdminCategory> {
  return request<AdminCategory>(`/api/admin/categories/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
}

export async function adminToggleCategoryActive(id: string, active: boolean): Promise<AdminCategory> {
  return request<AdminCategory>(`/api/admin/categories/${id}/active`, {
    method: 'PATCH',
    body: JSON.stringify({ active }),
  });
}

export async function adminReorderCategories(updates: Array<{ id: string; sortOrder: number }>): Promise<AdminCategory[]> {
  return request<AdminCategory[]>('/api/admin/categories/reorder', {
    method: 'POST',
    body: JSON.stringify(updates),
  });
}

export async function adminDeleteCategory(id: string): Promise<void> {
  return request<void>(`/api/admin/categories/${id}`, { method: 'DELETE' });
}

// ===== ADMIN - PRODUTOS =====

export interface AdminProduct {
  id: string;
  categoryId: string;
  category: { id: string; name: string; slug: string };
  name: string;
  slug: string;
  japaneseName: string | null;
  description: string;
  priceCents: number | null;
  priceOnRequest: boolean;
  pairing: string | null;
  tag: string | null;
  featured: boolean;
  active: boolean;
  sortOrder: number;
  images: PublicProductImage[];
  createdAt: string;
  updatedAt: string;
}

export interface AdminProductInput {
  categoryId: string;
  name: string;
  slug: string;
  japaneseName?: string | null;
  description: string;
  priceCents?: number | null;
  priceOnRequest?: boolean;
  pairing?: string | null;
  tag?: string | null;
  featured?: boolean;
  active?: boolean;
  sortOrder?: number;
}

export interface AdminProductListParams {
  categoryId?: string;
  search?: string;
  active?: boolean;
  featured?: boolean;
  page?: number;
  pageSize?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface AdminPaginatedProducts {
  items: AdminProduct[];
  total: number;
  page: number;
  pageSize: number;
}

export async function adminListProducts(params: AdminProductListParams = {}): Promise<AdminPaginatedProducts> {
  return request<AdminPaginatedProducts>('/api/admin/products', { params: params as ParamsRecord });
}

export async function adminGetProduct(id: string): Promise<AdminProduct> {
  return request<AdminProduct>(`/api/admin/products/${id}`);
}

export async function adminCreateProduct(data: AdminProductInput): Promise<AdminProduct> {
  return request<AdminProduct>('/api/admin/products', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function adminUpdateProduct(id: string, data: Partial<AdminProductInput>): Promise<AdminProduct> {
  return request<AdminProduct>(`/api/admin/products/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
}

export async function adminToggleProductActive(id: string, active: boolean): Promise<AdminProduct> {
  return request<AdminProduct>(`/api/admin/products/${id}/active`, {
    method: 'PATCH',
    body: JSON.stringify({ active }),
  });
}

export async function adminToggleProductFeatured(id: string, featured: boolean): Promise<AdminProduct> {
  return request<AdminProduct>(`/api/admin/products/${id}/featured`, {
    method: 'PATCH',
    body: JSON.stringify({ featured }),
  });
}

export async function adminUpdateProductPrice(id: string, priceCents: number | null, priceOnRequest: boolean): Promise<AdminProduct> {
  return request<AdminProduct>(`/api/admin/products/${id}/price`, {
    method: 'PATCH',
    body: JSON.stringify({ priceCents, priceOnRequest }),
  });
}

export async function adminChangeProductCategory(id: string, categoryId: string): Promise<AdminProduct> {
  return request<AdminProduct>(`/api/admin/products/${id}/category`, {
    method: 'PATCH',
    body: JSON.stringify({ categoryId }),
  });
}

export async function adminReorderProducts(updates: Array<{ id: string; sortOrder: number }>): Promise<AdminPaginatedProducts> {
  return request<AdminPaginatedProducts>('/api/admin/products/reorder', {
    method: 'POST',
    body: JSON.stringify(updates),
  });
}

export async function adminDeleteProduct(id: string): Promise<void> {
  return request<void>(`/api/admin/products/${id}`, { method: 'DELETE' });
}

// ===== ADMIN - IMAGENS =====

export interface AdminProductImage {
  id: string;
  productId: string;
  storageKey: string;
  url: string;
  altText: string | null;
  sortOrder: number;
  createdAt: string;
}

export interface AdminProductImageUpdate {
  altText?: string | null;
  sortOrder?: number;
}

export async function adminUploadProductImage(productId: string, file: File, altText?: string): Promise<AdminProductImage> {
  const formData = new FormData();
  formData.append('file', file);
  if (altText) formData.append('altText', altText);

  return request<AdminProductImage>(`/api/admin/products/${productId}/images`, {
    method: 'POST',
    body: formData,
  });
}

export async function adminUpdateImage(id: string, data: AdminProductImageUpdate): Promise<AdminProductImage> {
  return request<AdminProductImage>(`/api/admin/images/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
}

export async function adminDeleteImage(id: string): Promise<void> {
  return request<void>(`/api/admin/images/${id}`, { method: 'DELETE' });
}

export async function adminReorderImages(updates: Array<{ id: string; sortOrder: number }>): Promise<void> {
  return request<void>('/api/admin/images/reorder', {
    method: 'POST',
    body: JSON.stringify(updates),
  });
}

// ===== ADMIN - AUDITORIA =====

export interface AuditLog {
  id: string;
  adminId: string;
  admin: { id: string; email: string };
  action: string;
  entityType: string;
  entityId: string;
  metadata: unknown;
  createdAt: string;
}

export interface AdminPaginatedAuditLogs { items: AuditLog[]; total: number; page: number; pageSize: number; }

export async function adminGetAuditLogs(page = 1, pageSize = 50): Promise<AdminPaginatedAuditLogs> {
  return request<AdminPaginatedAuditLogs>(`/api/admin/audit/logs`, { params: { page, pageSize } });
}

export async function adminGetAuditLogsByEntity(entityType: string, entityId: string): Promise<AuditLog[]> {
  return request<AuditLog[]>(`/api/admin/audit/logs/${entityType}/${entityId}`);
}

// ===== ADMIN - RESERVAS =====

export interface AdminReservation {
  id: string;
  name: string;
  phone: string;
  date: string;
  time: string;
  guests: number;
  experience: 'SALAO' | 'SUSHI_BAR' | 'OMAKASE' | 'COMEMORACAO';
  notes: string | null;
  status: 'PENDENTE' | 'CONFIRMADA' | 'CANCELADA' | 'CONCLUIDA';
  handledByAdminId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AdminReservationListParams {
  status?: 'PENDENTE' | 'CONFIRMADA' | 'CANCELADA' | 'CONCLUIDA';
  date?: string;
  page?: number;
  pageSize?: number;
}

export interface AdminPaginatedReservations {
  items: AdminReservation[];
  total: number;
  page: number;
  pageSize: number;
}

export async function adminListReservations(params: AdminReservationListParams = {}): Promise<AdminPaginatedReservations> {
  return request<AdminPaginatedReservations>('/api/admin/reservations', { params: params as ParamsRecord });
}

export async function adminGetReservation(id: string): Promise<AdminReservation> {
  return request<AdminReservation>(`/api/admin/reservations/${id}`);
}

export async function adminUpdateReservationStatus(
  id: string,
  status: 'PENDENTE' | 'CONFIRMADA' | 'CANCELADA' | 'CONCLUIDA'
): Promise<AdminReservation> {
  return request<AdminReservation>(`/api/admin/reservations/${id}`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
}
