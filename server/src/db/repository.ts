export type AdminRole = 'super_admin' | 'admin';
export type ProductType = 'primary' | 'scissors_graspers_tip' | 'three_mm_insert';
export type EnquiryStatus = 'new' | 'pending' | 'contacted' | 'quoted' | 'closed' | 'spam';
export type ContactStatus = 'new' | 'read' | 'replied' | 'archived';

export interface AdminUserRecord {
  id: string;
  email: string;
  fullName: string;
  passwordHash: string;
  role: AdminRole;
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ProductCategoryRecord {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface ProductRecord {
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

export interface CreateProductInput {
  code: string | null;
  slug: string;
  name: string;
  categoryId: string;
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
}

export type UpdateProductInput = Partial<CreateProductInput>;

export interface EnquiryItemRecord {
  id: string;
  enquiryId: string;
  productId: string | null;
  productCode: string | null;
  productName: string;
  specification: string;
  quantity: number;
  createdAt: string;
}

export interface CustomerEnquiryRecord {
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
  dedupHash: string | null;
  clientIpHash: string | null;
  createdAt: string;
  updatedAt: string;
  items: EnquiryItemRecord[];
}

export interface CreateEnquiryInput {
  referenceCode: string;
  customerName: string;
  phone: string;
  email: string | null;
  organization: string | null;
  city: string | null;
  message: string | null;
  source: 'website_form' | 'whatsapp_builder' | 'enquiry_drawer';
  dedupHash: string;
  clientIpHash: string;
  items: Array<{
    productId: string | null;
    productCode: string | null;
    productName: string;
    specification: string;
    quantity: number;
  }>;
}

export interface ContactMessageRecord {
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
  dedupHash: string | null;
  clientIpHash: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateContactInput {
  referenceCode: string;
  name: string;
  phone: string;
  email: string | null;
  organization: string | null;
  subject: string | null;
  message: string;
  dedupHash: string;
  clientIpHash: string;
}

export interface ActivityLogRecord {
  id: string;
  actorAdminId: string | null;
  actorEmail: string | null;
  action: string;
  entityType: string;
  entityId: string | null;
  metadata: Record<string, unknown>;
  ipHash: string | null;
  createdAt: string;
}

export interface DashboardOverview {
  totalEnquiries: number;
  newEnquiries: number;
  pendingEnquiries: number;
  resolvedEnquiries: number;
  totalProducts: number;
  activeProducts: number;
  totalContacts: number;
  newContacts: number;
  recentEnquiries: CustomerEnquiryRecord[];
  recentActivity: ActivityLogRecord[];
}

export interface DatabaseRepository {
  ping(): Promise<{ connected: boolean; latencyMs: number; error?: string }>;

  // Admin Users
  findAdminByEmail(email: string): Promise<AdminUserRecord | null>;
  findAdminById(id: string): Promise<AdminUserRecord | null>;
  updateAdminLastLogin(id: string): Promise<void>;

  // Categories & Products
  listCategories(): Promise<ProductCategoryRecord[]>;
  listProducts(filters: {
    type?: 'all' | ProductType;
    includeInactive?: boolean;
    search?: string;
  }): Promise<ProductRecord[]>;
  findProductById(id: string): Promise<ProductRecord | null>;
  findProductByCode(code: string): Promise<ProductRecord | null>;
  createProduct(input: CreateProductInput): Promise<ProductRecord>;
  updateProduct(id: string, input: UpdateProductInput): Promise<ProductRecord | null>;
  deleteProduct(id: string): Promise<boolean>;
  uploadProductImage(params: {
    fileName: string;
    mimeType: string;
    buffer: Buffer;
  }): Promise<string>;

  // Customer Enquiries
  findRecentEnquiryByDedupHash(dedupHash: string, sinceIso: string): Promise<CustomerEnquiryRecord | null>;
  createEnquiry(input: CreateEnquiryInput): Promise<CustomerEnquiryRecord>;
  listEnquiries(filters: {
    status?: 'all' | EnquiryStatus;
    search?: string;
    limit?: number;
    offset?: number;
  }): Promise<{ enquiries: CustomerEnquiryRecord[]; total: number }>;
  findEnquiryById(id: string): Promise<CustomerEnquiryRecord | null>;
  updateEnquiryStatus(
    id: string,
    status: EnquiryStatus,
    adminNotes?: string | null,
  ): Promise<CustomerEnquiryRecord | null>;

  // Contact Messages
  findRecentContactByDedupHash(dedupHash: string, sinceIso: string): Promise<ContactMessageRecord | null>;
  createContactMessage(input: CreateContactInput): Promise<ContactMessageRecord>;
  listContactMessages(filters: {
    status?: 'all' | ContactStatus;
    search?: string;
    limit?: number;
    offset?: number;
  }): Promise<{ messages: ContactMessageRecord[]; total: number }>;
  updateContactStatus(
    id: string,
    status: ContactStatus,
    adminNotes?: string | null,
  ): Promise<ContactMessageRecord | null>;

  // Activity & Dashboard
  logActivity(entry: {
    actorAdminId?: string | null;
    actorEmail?: string | null;
    action: string;
    entityType: string;
    entityId?: string | null;
    metadata?: Record<string, unknown>;
    ipHash?: string | null;
  }): Promise<void>;
  listActivityLogs(limit?: number): Promise<ActivityLogRecord[]>;
  getDashboardOverview(): Promise<DashboardOverview>;
}
