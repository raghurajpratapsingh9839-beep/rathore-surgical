import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import {
  ActivityLogRecord,
  AdminUserRecord,
  ContactMessageRecord,
  ContactStatus,
  CreateContactInput,
  CreateEnquiryInput,
  CreateProductInput,
  CustomerEnquiryRecord,
  DashboardOverview,
  DatabaseRepository,
  EnquiryStatus,
  ProductCategoryRecord,
  ProductRecord,
  ProductType,
  UpdateProductInput,
} from '../../src/db/repository.js';
import { AppError } from '../../src/middleware/errorHandler.js';
import { SEED_CATEGORIES, SEED_PRODUCTS } from '../../src/utils/catalogueSeedData.js';

/**
 * Isolated Vitest in-memory repository harness for verifying Express routes,
 * Zod validation, bcrypt/JWT auth, duplicate detection, and error handling
 * without touching live Supabase production tables.
 */
export class InMemoryTestRepository implements DatabaseRepository {
  public admins: AdminUserRecord[] = [];
  public categories: ProductCategoryRecord[] = [];
  public products: ProductRecord[] = [];
  public enquiries: CustomerEnquiryRecord[] = [];
  public contacts: ContactMessageRecord[] = [];
  public activityLogs: ActivityLogRecord[] = [];
  public simulateDbError = false;

  constructor() {
    this.seedDefaults();
  }

  private seedDefaults() {
    const now = new Date().toISOString();
    const adminPasswordHash = bcrypt.hashSync('TestAdmin@2026!', 10);

    this.admins = [
      {
        id: '00000000-0000-4000-8000-000000000001',
        email: 'admin@rathoresurgical.local',
        fullName: 'Kalpnath Singh',
        passwordHash: adminPasswordHash,
        role: 'super_admin',
        isActive: true,
        lastLoginAt: null,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: '00000000-0000-4000-8000-000000000002',
        email: 'disabled@rathoresurgical.local',
        fullName: 'Disabled User',
        passwordHash: adminPasswordHash,
        role: 'admin',
        isActive: false,
        lastLoginAt: null,
        createdAt: now,
        updatedAt: now,
      },
    ];

    this.categories = SEED_CATEGORIES.map((c, idx) => ({
      id: `10000000-0000-4000-8000-00000000000${idx + 1}`,
      slug: c.slug,
      name: c.name,
      description: c.description,
      displayOrder: c.displayOrder,
      createdAt: now,
      updatedAt: now,
    }));

    const catBySlug = new Map(this.categories.map((c) => [c.slug, c]));

    this.products = SEED_PRODUCTS.map((p, idx) => {
      const cat = catBySlug.get(p.categorySlug)!;
      return {
        id: `20000000-0000-4000-8000-${String(idx + 1).padStart(12, '0')}`,
        code: p.code,
        slug: p.slug,
        name: p.name,
        categoryId: cat.id,
        categoryName: cat.name,
        categorySlug: cat.slug,
        productType: p.productType,
        size: p.size,
        length: p.length,
        cataloguePage: p.cataloguePage,
        diameterTags: p.diameterTags,
        imageUrl: p.imageUrl,
        modelUrl: p.modelUrl,
        aspect: p.aspect,
        observedMarkings: p.observedMarkings,
        visualOverview: p.visualOverview,
        isActive: true,
        sortOrder: p.sortOrder,
        createdAt: now,
        updatedAt: now,
      };
    });
  }

  private guardDb() {
    if (this.simulateDbError) {
      throw new AppError(500, 'DB_ERROR', 'Simulated PostgreSQL connection failure.');
    }
  }

  async ping() {
    if (this.simulateDbError) {
      return { connected: false, latencyMs: 2, error: 'Simulated failure' };
    }
    return { connected: true, latencyMs: 1 };
  }

  async findAdminByEmail(email: string) {
    this.guardDb();
    return this.admins.find((a) => a.email.toLowerCase() === email.trim().toLowerCase()) ?? null;
  }

  async findAdminById(id: string) {
    this.guardDb();
    return this.admins.find((a) => a.id === id) ?? null;
  }

  async updateAdminLastLogin(id: string) {
    this.guardDb();
    const admin = this.admins.find((a) => a.id === id);
    if (admin) admin.lastLoginAt = new Date().toISOString();
  }

  async listCategories() {
    this.guardDb();
    return [...this.categories];
  }

  async listProducts(filters: {
    type?: 'all' | ProductType;
    includeInactive?: boolean;
    search?: string;
  }) {
    this.guardDb();
    const q = (filters.search || '').trim().toLowerCase();
    return this.products.filter((p) => {
      if (filters.type && filters.type !== 'all' && p.productType !== filters.type) return false;
      if (!filters.includeInactive && !p.isActive) return false;
      if (q && !p.name.toLowerCase().includes(q) && !(p.code || '').toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }

  async findProductById(id: string) {
    this.guardDb();
    return this.products.find((p) => p.id === id) ?? null;
  }

  async findProductByCode(code: string) {
    this.guardDb();
    return (
      this.products.find((p) => p.code && p.code.toLowerCase() === code.trim().toLowerCase()) ??
      null
    );
  }

  async createProduct(input: CreateProductInput) {
    this.guardDb();
    if (input.code && this.products.some((p) => p.code?.toLowerCase() === input.code!.toLowerCase())) {
      throw new AppError(409, 'DUPLICATE_PRODUCT', 'A product with that code or slug already exists.');
    }
    const cat = this.categories.find((c) => c.id === input.categoryId);
    if (!cat) {
      throw new AppError(400, 'INVALID_CATEGORY', 'Selected category does not exist.');
    }
    const now = new Date().toISOString();
    const created: ProductRecord = {
      id: crypto.randomUUID(),
      ...input,
      categoryName: cat.name,
      categorySlug: cat.slug,
      createdAt: now,
      updatedAt: now,
    };
    this.products.push(created);
    return created;
  }

  async updateProduct(id: string, input: UpdateProductInput) {
    this.guardDb();
    const idx = this.products.findIndex((p) => p.id === id);
    if (idx === -1) return null;
    const current = this.products[idx];
    const cat = input.categoryId
      ? this.categories.find((c) => c.id === input.categoryId)
      : this.categories.find((c) => c.id === current.categoryId);
    const updated: ProductRecord = {
      ...current,
      ...input,
      categoryName: cat?.name || current.categoryName,
      categorySlug: cat?.slug || current.categorySlug,
      updatedAt: new Date().toISOString(),
    };
    this.products[idx] = updated;
    return updated;
  }

  async deleteProduct(id: string) {
    this.guardDb();
    const lenBefore = this.products.length;
    this.products = this.products.filter((p) => p.id !== id);
    return this.products.length < lenBefore;
  }

  async uploadProductImage(params: { fileName: string; mimeType: string; buffer: Buffer }) {
    this.guardDb();
    return `https://mock-storage.local/product-images/${Date.now()}-${params.fileName}`;
  }

  async findRecentEnquiryByDedupHash(dedupHash: string, sinceIso: string) {
    this.guardDb();
    return (
      this.enquiries.find((e) => e.dedupHash === dedupHash && e.createdAt >= sinceIso) ?? null
    );
  }

  async createEnquiry(input: CreateEnquiryInput) {
    this.guardDb();
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const items = input.items.map((item) => ({
      id: crypto.randomUUID(),
      enquiryId: id,
      productId: item.productId,
      productCode: item.productCode,
      productName: item.productName,
      specification: item.specification,
      quantity: item.quantity,
      createdAt: now,
    }));
    const created: CustomerEnquiryRecord = {
      id,
      referenceCode: input.referenceCode,
      customerName: input.customerName,
      phone: input.phone,
      email: input.email,
      organization: input.organization,
      city: input.city,
      message: input.message,
      source: input.source,
      status: 'new',
      adminNotes: null,
      totalItems: items.length,
      totalQuantity: items.reduce((s, i) => s + i.quantity, 0),
      dedupHash: input.dedupHash,
      clientIpHash: input.clientIpHash,
      createdAt: now,
      updatedAt: now,
      items,
    };
    this.enquiries.unshift(created);
    return created;
  }

  async listEnquiries(filters: {
    status?: 'all' | EnquiryStatus;
    search?: string;
    limit?: number;
    offset?: number;
  }) {
    this.guardDb();
    const q = (filters.search || '').trim().toLowerCase();
    const matched = this.enquiries.filter((e) => {
      if (filters.status && filters.status !== 'all' && e.status !== filters.status) return false;
      if (
        q &&
        !e.customerName.toLowerCase().includes(q) &&
        !e.phone.toLowerCase().includes(q) &&
        !e.referenceCode.toLowerCase().includes(q) &&
        !(e.organization || '').toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
    const offset = filters.offset ?? 0;
    const limit = filters.limit ?? 50;
    return {
      enquiries: matched.slice(offset, offset + limit),
      total: matched.length,
    };
  }

  async findEnquiryById(id: string) {
    this.guardDb();
    return this.enquiries.find((e) => e.id === id) ?? null;
  }

  async updateEnquiryStatus(id: string, status: EnquiryStatus, adminNotes?: string | null) {
    this.guardDb();
    const enq = this.enquiries.find((e) => e.id === id);
    if (!enq) return null;
    enq.status = status;
    if (adminNotes !== undefined) enq.adminNotes = adminNotes;
    enq.updatedAt = new Date().toISOString();
    return enq;
  }

  async findRecentContactByDedupHash(dedupHash: string, sinceIso: string) {
    this.guardDb();
    return (
      this.contacts.find((c) => c.dedupHash === dedupHash && c.createdAt >= sinceIso) ?? null
    );
  }

  async createContactMessage(input: CreateContactInput) {
    this.guardDb();
    const now = new Date().toISOString();
    const created: ContactMessageRecord = {
      id: crypto.randomUUID(),
      referenceCode: input.referenceCode,
      name: input.name,
      phone: input.phone,
      email: input.email,
      organization: input.organization,
      subject: input.subject,
      message: input.message,
      status: 'new',
      adminNotes: null,
      dedupHash: input.dedupHash,
      clientIpHash: input.clientIpHash,
      createdAt: now,
      updatedAt: now,
    };
    this.contacts.unshift(created);
    return created;
  }

  async listContactMessages(filters: {
    status?: 'all' | ContactStatus;
    search?: string;
    limit?: number;
    offset?: number;
  }) {
    this.guardDb();
    const q = (filters.search || '').trim().toLowerCase();
    const matched = this.contacts.filter((c) => {
      if (filters.status && filters.status !== 'all' && c.status !== filters.status) return false;
      if (
        q &&
        !c.name.toLowerCase().includes(q) &&
        !c.phone.toLowerCase().includes(q) &&
        !c.referenceCode.toLowerCase().includes(q) &&
        !(c.subject || '').toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
    const offset = filters.offset ?? 0;
    const limit = filters.limit ?? 50;
    return {
      messages: matched.slice(offset, offset + limit),
      total: matched.length,
    };
  }

  async updateContactStatus(id: string, status: ContactStatus, adminNotes?: string | null) {
    this.guardDb();
    const msg = this.contacts.find((c) => c.id === id);
    if (!msg) return null;
    msg.status = status;
    if (adminNotes !== undefined) msg.adminNotes = adminNotes;
    msg.updatedAt = new Date().toISOString();
    return msg;
  }

  async logActivity(entry: {
    actorAdminId?: string | null;
    actorEmail?: string | null;
    action: string;
    entityType: string;
    entityId?: string | null;
    metadata?: Record<string, unknown>;
    ipHash?: string | null;
  }) {
    this.activityLogs.unshift({
      id: crypto.randomUUID(),
      actorAdminId: entry.actorAdminId ?? null,
      actorEmail: entry.actorEmail ?? null,
      action: entry.action,
      entityType: entry.entityType,
      entityId: entry.entityId ?? null,
      metadata: entry.metadata ?? {},
      ipHash: entry.ipHash ?? null,
      createdAt: new Date().toISOString(),
    });
  }

  async listActivityLogs(limit = 40) {
    this.guardDb();
    return this.activityLogs.slice(0, limit);
  }

  async getDashboardOverview(): Promise<DashboardOverview> {
    this.guardDb();
    return {
      totalEnquiries: this.enquiries.length,
      newEnquiries: this.enquiries.filter((e) => e.status === 'new').length,
      pendingEnquiries: this.enquiries.filter((e) => e.status === 'pending').length,
      resolvedEnquiries: this.enquiries.filter((e) =>
        ['contacted', 'quoted', 'closed'].includes(e.status),
      ).length,
      totalProducts: this.products.length,
      activeProducts: this.products.filter((p) => p.isActive).length,
      totalContacts: this.contacts.length,
      newContacts: this.contacts.filter((c) => c.status === 'new').length,
      recentEnquiries: this.enquiries.slice(0, 5),
      recentActivity: this.activityLogs.slice(0, 12),
    };
  }
}
