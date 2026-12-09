export type ProductType = 'primary' | 'scissors_graspers_tip' | 'three_mm_insert';
export type EnquiryStatus = 'new' | 'pending' | 'contacted' | 'quoted' | 'closed' | 'spam';
export type ContactStatus = 'new' | 'read' | 'replied' | 'archived';

export interface ApiErrorPayload {
  code: string;
  message: string;
  details?: unknown;
}

export class ApiError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly details?: unknown;

  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export interface HealthResponse {
  success: boolean;
  status: 'ok' | 'degraded';
  timestamp: string;
  database: {
    provider: string;
    configured: boolean;
    connected: boolean;
    latencyMs?: number;
    message: string;
  };
  authConfigured: boolean;
}

export interface ApiCategory {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  displayOrder: number;
}

export interface ApiProduct {
  id: string;
  code: string | null;
  slug: string;
  name: string;
  categoryId: string;
  categoryName: string;
  categorySlug: string;
  productType: ProductType;
  size: string;
  length: string;
  cataloguePage: string;
  diameterTags: string[];
  imageUrl: string;
  modelUrl: string | null;
  aspect: 'portrait' | 'landscape';
  observedMarkings: string[];
  visualOverview: string;
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface ApiEnquiryItem {
  id: string;
  enquiryId: string;
  productId: string | null;
  productCode: string | null;
  productName: string;
  specification: string;
  quantity: number;
}

export interface ApiCustomerEnquiry {
  id: string;
  referenceCode: string;
  customerName: string;
  phone: string;
  email: string | null;
  organization: string | null;
  city: string | null;
  message: string | null;
  source: 'website_form' | 'whatsapp_builder' | 'enquiry_drawer';
  status: EnquiryStatus;
  adminNotes: string | null;
  totalItems: number;
  totalQuantity: number;
  createdAt: string;
  updatedAt: string;
  items: ApiEnquiryItem[];
}

export interface ApiContactMessage {
  id: string;
  referenceCode: string;
  name: string;
  phone: string;
  email: string | null;
  organization: string | null;
  subject: string | null;
  message: string;
  status: ContactStatus;
  adminNotes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ApiActivityLog {
  id: string;
  actorAdminId: string | null;
  actorEmail: string | null;
  action: string;
  entityType: string;
  entityId: string | null;
  metadata: Record<string, unknown>;
  createdAt: string;
}

export interface ApiDashboardOverview {
  totalEnquiries: number;
  newEnquiries: number;
  pendingEnquiries: number;
  resolvedEnquiries: number;
  totalProducts: number;
  activeProducts: number;
  totalContacts: number;
  newContacts: number;
  recentEnquiries: ApiCustomerEnquiry[];
  recentActivity: ApiActivityLog[];
}

export interface AdminProfile {
  id: string;
  email: string;
  fullName: string;
  role: 'super_admin' | 'admin';
}

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '')
  .trim()
  .replace(/\/+$/, '')
  .replace(/\/api\/?$/, '');

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  if (!(init.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE}/api${path}`, {
      ...init,
      headers,
      credentials: 'include',
    });
  } catch {
    throw new ApiError(
      0,
      'NETWORK_UNREACHABLE',
      'Unable to reach the backend server right now (if newly woken from sleep, please retry in a few seconds) or send via WhatsApp directly.',
    );
  }

  let payload: Record<string, unknown> | null = null;
  try {
    payload = (await response.json()) as Record<string, unknown>;
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const errObj = (payload?.error as ApiErrorPayload | undefined) ?? undefined;
    throw new ApiError(
      response.status,
      errObj?.code || 'HTTP_ERROR',
      errObj?.message || `Request failed with HTTP ${response.status}.`,
      errObj?.details,
    );
  }

  return payload as T;
}

export const api = {
  health: () => request<HealthResponse>('/health'),

  listCategories: () => request<{ success: boolean; categories: ApiCategory[] }>('/categories'),

  listPublicProducts: (type: 'all' | ProductType = 'all') =>
    request<{ success: boolean; products: ApiProduct[] }>(`/products?type=${type}`),

  submitEnquiry: (body: {
    customerName: string;
    phone: string;
    email?: string;
    organization?: string;
    city?: string;
    message?: string;
    source: 'website_form' | 'whatsapp_builder' | 'enquiry_drawer';
    items: Array<{
      productId?: string | null;
      productCode?: string | null;
      productName: string;
      specification: string;
      quantity: number;
    }>;
    website?: string;
  }) =>
    request<{
      success: boolean;
      enquiry: {
        id: string;
        referenceCode: string;
        status: EnquiryStatus;
        totalItems: number;
        totalQuantity: number;
        createdAt: string;
      };
    }>('/enquiries', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  submitContact: (body: {
    name: string;
    phone: string;
    email?: string;
    organization?: string;
    subject?: string;
    message: string;
    website?: string;
  }) =>
    request<{
      success: boolean;
      contact: {
        id: string;
        referenceCode: string;
        status: ContactStatus;
        createdAt: string;
      };
    }>('/contact', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  // Admin Auth
  login: (email: string, password: string) =>
    request<{ success: boolean; token: string; admin: AdminProfile }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  logout: () =>
    request<{ success: boolean }>('/auth/logout', {
      method: 'POST',
    }),

  me: () => request<{ success: boolean; admin: AdminProfile }>('/auth/me'),

  // Admin Protected Operations
  getDashboard: () =>
    request<{ success: boolean; overview: ApiDashboardOverview }>('/admin/dashboard'),

  getActivityLogs: (limit = 50) =>
    request<{ success: boolean; logs: ApiActivityLog[] }>(`/admin/activity?limit=${limit}`),

  listAdminProducts: () =>
    request<{ success: boolean; products: ApiProduct[] }>('/admin/products?includeInactive=true'),

  createProduct: (body: {
    code?: string | null;
    name: string;
    categoryId: string;
    productType: ProductType;
    size: string;
    length: string;
    cataloguePage: string;
    diameterTags: string[];
    imageUrl: string;
    modelUrl?: string | null;
    aspect: 'portrait' | 'landscape';
    observedMarkings: string[];
    visualOverview: string;
    isActive: boolean;
    sortOrder: number;
  }) =>
    request<{ success: boolean; product: ApiProduct }>('/admin/products', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  updateProduct: (id: string, body: Record<string, unknown>) =>
    request<{ success: boolean; product: ApiProduct }>(`/admin/products/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    }),

  deleteProduct: (id: string) =>
    request<{ success: boolean }>(`/admin/products/${id}`, {
      method: 'DELETE',
    }),

  uploadProductImage: (file: File) => {
    const formData = new FormData();
    formData.append('image', file);
    return request<{ success: boolean; imageUrl: string }>('/admin/products/upload-image', {
      method: 'POST',
      body: formData,
    });
  },

  listEnquiries: (params: { status?: string; search?: string } = {}) => {
    const qs = new URLSearchParams();
    if (params.status) qs.set('status', params.status);
    if (params.search) qs.set('search', params.search);
    return request<{ success: boolean; enquiries: ApiCustomerEnquiry[]; total: number }>(
      `/admin/enquiries?${qs.toString()}`,
    );
  },

  updateEnquiryStatus: (id: string, status: EnquiryStatus, adminNotes?: string | null) =>
    request<{ success: boolean; enquiry: ApiCustomerEnquiry }>(`/admin/enquiries/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status, adminNotes }),
    }),

  listContacts: (params: { status?: string; search?: string } = {}) => {
    const qs = new URLSearchParams();
    if (params.status) qs.set('status', params.status);
    if (params.search) qs.set('search', params.search);
    return request<{ success: boolean; messages: ApiContactMessage[]; total: number }>(
      `/admin/contacts?${qs.toString()}`,
    );
  },

  updateContactStatus: (id: string, status: ContactStatus, adminNotes?: string | null) =>
    request<{ success: boolean; contact: ApiContactMessage }>(`/admin/contacts/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status, adminNotes }),
    }),
};
