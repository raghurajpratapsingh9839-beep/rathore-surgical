import crypto from 'node:crypto';
import { SupabaseClient } from '@supabase/supabase-js';
import { AppError } from '../middleware/errorHandler.js';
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
  EnquiryItemRecord,
  EnquiryStatus,
  ProductCategoryRecord,
  ProductRecord,
  ProductType,
  UpdateProductInput,
} from './repository.js';

function sanitizeSearchTerm(raw: string): string {
  return raw.replace(/[%(),.*]/g, ' ').trim();
}

function mapAdmin(row: Record<string, unknown>): AdminUserRecord {
  return {
    id: String(row.id),
    email: String(row.email),
    fullName: String(row.full_name),
    passwordHash: String(row.password_hash),
    role: row.role === 'super_admin' ? 'super_admin' : 'admin',
    isActive: Boolean(row.is_active),
    lastLoginAt: row.last_login_at ? String(row.last_login_at) : null,
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

function mapCategory(row: Record<string, unknown>): ProductCategoryRecord {
  return {
    id: String(row.id),
    slug: String(row.slug),
    name: String(row.name),
    description: row.description ? String(row.description) : null,
    displayOrder: Number(row.display_order ?? 0),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

function mapProduct(row: Record<string, unknown>): ProductRecord {
  const cat = row.product_categories as Record<string, unknown> | null | undefined;
  return {
    id: String(row.id),
    code: row.code ? String(row.code) : null,
    slug: String(row.slug),
    name: String(row.name),
    categoryId: String(row.category_id),
    categoryName: cat?.name ? String(cat.name) : '',
    categorySlug: cat?.slug ? String(cat.slug) : '',
    productType: row.product_type as ProductType,
    size: String(row.size),
    length: String(row.length),
    cataloguePage: String(row.catalogue_page),
    diameterTags: Array.isArray(row.diameter_tags) ? row.diameter_tags.map(String) : [],
    imageUrl: String(row.image_url),
    modelUrl: row.model_url ? String(row.model_url) : null,
    aspect: row.aspect === 'portrait' ? 'portrait' : 'landscape',
    observedMarkings: Array.isArray(row.observed_markings)
      ? row.observed_markings.map(String)
      : [],
    visualOverview: String(row.visual_overview),
    isActive: Boolean(row.is_active),
    sortOrder: Number(row.sort_order ?? 0),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

function mapEnquiryItem(row: Record<string, unknown>): EnquiryItemRecord {
  return {
    id: String(row.id),
    enquiryId: String(row.enquiry_id),
    productId: row.product_id ? String(row.product_id) : null,
    productCode: row.product_code ? String(row.product_code) : null,
    productName: String(row.product_name),
    specification: String(row.specification),
    quantity: Number(row.quantity),
    createdAt: String(row.created_at),
  };
}

function mapEnquiry(row: Record<string, unknown>): CustomerEnquiryRecord {
  const rawItems = Array.isArray(row.enquiry_items)
    ? (row.enquiry_items as Record<string, unknown>[])
    : [];
  return {
    id: String(row.id),
    referenceCode: String(row.reference_code),
    customerName: String(row.customer_name),
    phone: String(row.phone),
    email: row.email ? String(row.email) : null,
    organization: row.organization ? String(row.organization) : null,
    city: row.city ? String(row.city) : null,
    message: row.message ? String(row.message) : null,
    source: (row.source as CustomerEnquiryRecord['source']) || 'website_form',
    status: (row.status as EnquiryStatus) || 'new',
    adminNotes: row.admin_notes ? String(row.admin_notes) : null,
    totalItems: Number(row.total_items ?? rawItems.length),
    totalQuantity: Number(row.total_quantity ?? 0),
    dedupHash: row.dedup_hash ? String(row.dedup_hash) : null,
    clientIpHash: row.client_ip_hash ? String(row.client_ip_hash) : null,
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
    items: rawItems.map(mapEnquiryItem),
  };
}

function mapContact(row: Record<string, unknown>): ContactMessageRecord {
  return {
    id: String(row.id),
    referenceCode: String(row.reference_code),
    name: String(row.name),
    phone: String(row.phone),
    email: row.email ? String(row.email) : null,
    organization: row.organization ? String(row.organization) : null,
    subject: row.subject ? String(row.subject) : null,
    message: String(row.message),
    status: (row.status as ContactStatus) || 'new',
    adminNotes: row.admin_notes ? String(row.admin_notes) : null,
    dedupHash: row.dedup_hash ? String(row.dedup_hash) : null,
    clientIpHash: row.client_ip_hash ? String(row.client_ip_hash) : null,
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

function mapActivity(row: Record<string, unknown>): ActivityLogRecord {
  return {
    id: String(row.id),
    actorAdminId: row.actor_admin_id ? String(row.actor_admin_id) : null,
    actorEmail: row.actor_email ? String(row.actor_email) : null,
    action: String(row.action),
    entityType: String(row.entity_type),
    entityId: row.entity_id ? String(row.entity_id) : null,
    metadata: (row.metadata as Record<string, unknown>) || {},
    ipHash: row.ip_hash ? String(row.ip_hash) : null,
    createdAt: String(row.created_at),
  };
}

export class SupabaseRepository implements DatabaseRepository {
  constructor(
    private readonly client: SupabaseClient,
    private readonly storageBucket: string,
  ) {}

  async ping(): Promise<{ connected: boolean; latencyMs: number; error?: string }> {
    const start = Date.now();
    try {
      const { error } = await this.client.from('product_categories').select('id').limit(1);
      if (error) {
        return { connected: false, latencyMs: Date.now() - start, error: error.message };
      }
      return { connected: true, latencyMs: Date.now() - start };
    } catch (err) {
      return {
        connected: false,
        latencyMs: Date.now() - start,
        error: err instanceof Error ? err.message : 'Database ping failed',
      };
    }
  }

  async findAdminByEmail(email: string): Promise<AdminUserRecord | null> {
    const { data, error } = await this.client
      .from('admin_users')
      .select('*')
      .ilike('email', email.trim())
      .maybeSingle();

    if (error) throw new AppError(500, 'DB_ERROR', error.message);
    return data ? mapAdmin(data) : null;
  }

  async findAdminById(id: string): Promise<AdminUserRecord | null> {
    const { data, error } = await this.client
      .from('admin_users')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error) throw new AppError(500, 'DB_ERROR', error.message);
    return data ? mapAdmin(data) : null;
  }

  async updateAdminLastLogin(id: string): Promise<void> {
    const { error } = await this.client
      .from('admin_users')
      .update({ last_login_at: new Date().toISOString() })
      .eq('id', id);
    if (error) throw new AppError(500, 'DB_ERROR', error.message);
  }

  async listCategories(): Promise<ProductCategoryRecord[]> {
    const { data, error } = await this.client
      .from('product_categories')
      .select('*')
      .order('display_order', { ascending: true });
    if (error) throw new AppError(500, 'DB_ERROR', error.message);
    return (data || []).map(mapCategory);
  }

  async listProducts(filters: {
    type?: 'all' | ProductType;
    includeInactive?: boolean;
    search?: string;
  }): Promise<ProductRecord[]> {
    let query = this.client
      .from('products')
      .select('*, product_categories(id, name, slug)')
      .order('sort_order', { ascending: true })
      .order('code', { ascending: true });

    if (filters.type && filters.type !== 'all') {
      query = query.eq('product_type', filters.type);
    }
    if (!filters.includeInactive) {
      query = query.eq('is_active', true);
    }
    const cleanSearch = sanitizeSearchTerm(filters.search || '');
    if (cleanSearch) {
      query = query.or(`name.ilike.%${cleanSearch}%,code.ilike.%${cleanSearch}%,size.ilike.%${cleanSearch}%`);
    }

    const { data, error } = await query;
    if (error) throw new AppError(500, 'DB_ERROR', error.message);
    return (data || []).map(mapProduct);
  }

  async findProductById(id: string): Promise<ProductRecord | null> {
    const { data, error } = await this.client
      .from('products')
      .select('*, product_categories(id, name, slug)')
      .eq('id', id)
      .maybeSingle();
    if (error) throw new AppError(500, 'DB_ERROR', error.message);
    return data ? mapProduct(data) : null;
  }

  async findProductByCode(code: string): Promise<ProductRecord | null> {
    const { data, error } = await this.client
      .from('products')
      .select('*, product_categories(id, name, slug)')
      .ilike('code', code.trim())
      .maybeSingle();
    if (error) throw new AppError(500, 'DB_ERROR', error.message);
    return data ? mapProduct(data) : null;
  }

  async createProduct(input: CreateProductInput): Promise<ProductRecord> {
    const { data, error } = await this.client
      .from('products')
      .insert({
        code: input.code,
        slug: input.slug,
        name: input.name,
        category_id: input.categoryId,
        product_type: input.productType,
        size: input.size,
        length: input.length,
        catalogue_page: input.cataloguePage,
        diameter_tags: input.diameterTags,
        image_url: input.imageUrl,
        model_url: input.modelUrl,
        aspect: input.aspect,
        observed_markings: input.observedMarkings,
        visual_overview: input.visualOverview,
        is_active: input.isActive,
        sort_order: input.sortOrder,
      })
      .select('*, product_categories(id, name, slug)')
      .single();

    if (error) {
      if (error.code === '23505') {
        throw new AppError(409, 'DUPLICATE_PRODUCT', 'A product with that code or slug already exists.');
      }
      if (error.code === '23503') {
        throw new AppError(400, 'INVALID_CATEGORY', 'Selected category does not exist.');
      }
      throw new AppError(500, 'DB_ERROR', error.message);
    }

    return mapProduct(data);
  }

  async updateProduct(id: string, input: UpdateProductInput): Promise<ProductRecord | null> {
    const patch: Record<string, unknown> = {};
    if (input.code !== undefined) patch.code = input.code;
    if (input.slug !== undefined) patch.slug = input.slug;
    if (input.name !== undefined) patch.name = input.name;
    if (input.categoryId !== undefined) patch.category_id = input.categoryId;
    if (input.productType !== undefined) patch.product_type = input.productType;
    if (input.size !== undefined) patch.size = input.size;
    if (input.length !== undefined) patch.length = input.length;
    if (input.cataloguePage !== undefined) patch.catalogue_page = input.cataloguePage;
    if (input.diameterTags !== undefined) patch.diameter_tags = input.diameterTags;
    if (input.imageUrl !== undefined) patch.image_url = input.imageUrl;
    if (input.modelUrl !== undefined) patch.model_url = input.modelUrl;
    if (input.aspect !== undefined) patch.aspect = input.aspect;
    if (input.observedMarkings !== undefined) patch.observed_markings = input.observedMarkings;
    if (input.visualOverview !== undefined) patch.visual_overview = input.visualOverview;
    if (input.isActive !== undefined) patch.is_active = input.isActive;
    if (input.sortOrder !== undefined) patch.sort_order = input.sortOrder;

    const { data, error } = await this.client
      .from('products')
      .update(patch)
      .eq('id', id)
      .select('*, product_categories(id, name, slug)')
      .maybeSingle();

    if (error) {
      if (error.code === '23505') {
        throw new AppError(409, 'DUPLICATE_PRODUCT', 'Product code or slug conflicts with an existing item.');
      }
      throw new AppError(500, 'DB_ERROR', error.message);
    }

    return data ? mapProduct(data) : null;
  }

  async deleteProduct(id: string): Promise<boolean> {
    const { data, error } = await this.client
      .from('products')
      .delete()
      .eq('id', id)
      .select('id');

    if (error) throw new AppError(500, 'DB_ERROR', error.message);
    return (data || []).length > 0;
  }

  async uploadProductImage(params: {
    fileName: string;
    mimeType: string;
    buffer: Buffer;
  }): Promise<string> {
    const ext = params.fileName.split('.').pop()?.toLowerCase().replace(/[^a-z0-9]/g, '') || 'png';
    const safeName = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}.${ext}`;
    const objectPath = `instruments/${safeName}`;

    const { error: uploadError } = await this.client.storage
      .from(this.storageBucket)
      .upload(objectPath, params.buffer, {
        contentType: params.mimeType,
        upsert: false,
      });

    if (uploadError) {
      throw new AppError(500, 'IMAGE_UPLOAD_FAILED', `Supabase Storage upload failed: ${uploadError.message}`);
    }

    const { data } = this.client.storage.from(this.storageBucket).getPublicUrl(objectPath);
    return data.publicUrl;
  }

  async findRecentEnquiryByDedupHash(
    dedupHash: string,
    sinceIso: string,
  ): Promise<CustomerEnquiryRecord | null> {
    const { data, error } = await this.client
      .from('customer_enquiries')
      .select('*, enquiry_items(*)')
      .eq('dedup_hash', dedupHash)
      .gte('created_at', sinceIso)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error) throw new AppError(500, 'DB_ERROR', error.message);
    return data ? mapEnquiry(data) : null;
  }

  async createEnquiry(input: CreateEnquiryInput): Promise<CustomerEnquiryRecord> {
    const totalItems = input.items.length;
    const totalQuantity = input.items.reduce((sum, item) => sum + item.quantity, 0);

    const { data: header, error: headerErr } = await this.client
      .from('customer_enquiries')
      .insert({
        reference_code: input.referenceCode,
        customer_name: input.customerName,
        phone: input.phone,
        email: input.email,
        organization: input.organization,
        city: input.city,
        message: input.message,
        source: input.source,
        status: 'new',
        total_items: totalItems,
        total_quantity: totalQuantity,
        dedup_hash: input.dedupHash,
        client_ip_hash: input.clientIpHash,
      })
      .select('*')
      .single();

    if (headerErr || !header) {
      throw new AppError(500, 'DB_ERROR', headerErr?.message || 'Could not create enquiry record.');
    }

    const itemsPayload = input.items.map((item) => ({
      enquiry_id: header.id,
      product_id: item.productId,
      product_code: item.productCode,
      product_name: item.productName,
      specification: item.specification,
      quantity: item.quantity,
    }));

    const { data: items, error: itemsErr } = await this.client
      .from('enquiry_items')
      .insert(itemsPayload)
      .select('*');

    if (itemsErr) {
      // Compensating cleanup so orphaned header does not remain
      await this.client.from('customer_enquiries').delete().eq('id', header.id);
      throw new AppError(500, 'DB_ERROR', `Failed to save enquiry items: ${itemsErr.message}`);
    }

    return mapEnquiry({ ...header, enquiry_items: items || [] });
  }

  async listEnquiries(filters: {
    status?: 'all' | EnquiryStatus;
    search?: string;
    limit?: number;
    offset?: number;
  }): Promise<{ enquiries: CustomerEnquiryRecord[]; total: number }> {
    const limit = filters.limit ?? 50;
    const offset = filters.offset ?? 0;

    let query = this.client
      .from('customer_enquiries')
      .select('*, enquiry_items(*)', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (filters.status && filters.status !== 'all') {
      query = query.eq('status', filters.status);
    }
    const cleanSearch = sanitizeSearchTerm(filters.search || '');
    if (cleanSearch) {
      query = query.or(
        `customer_name.ilike.%${cleanSearch}%,phone.ilike.%${cleanSearch}%,reference_code.ilike.%${cleanSearch}%,organization.ilike.%${cleanSearch}%`,
      );
    }

    const { data, error, count } = await query;
    if (error) throw new AppError(500, 'DB_ERROR', error.message);

    return {
      enquiries: (data || []).map(mapEnquiry),
      total: Number(count ?? 0),
    };
  }

  async findEnquiryById(id: string): Promise<CustomerEnquiryRecord | null> {
    const { data, error } = await this.client
      .from('customer_enquiries')
      .select('*, enquiry_items(*)')
      .eq('id', id)
      .maybeSingle();

    if (error) throw new AppError(500, 'DB_ERROR', error.message);
    return data ? mapEnquiry(data) : null;
  }

  async updateEnquiryStatus(
    id: string,
    status: EnquiryStatus,
    adminNotes?: string | null,
  ): Promise<CustomerEnquiryRecord | null> {
    const patch: Record<string, unknown> = { status };
    if (adminNotes !== undefined) {
      patch.admin_notes = adminNotes;
    }

    const { data, error } = await this.client
      .from('customer_enquiries')
      .update(patch)
      .eq('id', id)
      .select('*, enquiry_items(*)')
      .maybeSingle();

    if (error) throw new AppError(500, 'DB_ERROR', error.message);
    return data ? mapEnquiry(data) : null;
  }

  async findRecentContactByDedupHash(
    dedupHash: string,
    sinceIso: string,
  ): Promise<ContactMessageRecord | null> {
    const { data, error } = await this.client
      .from('contact_messages')
      .select('*')
      .eq('dedup_hash', dedupHash)
      .gte('created_at', sinceIso)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error) throw new AppError(500, 'DB_ERROR', error.message);
    return data ? mapContact(data) : null;
  }

  async createContactMessage(input: CreateContactInput): Promise<ContactMessageRecord> {
    const { data, error } = await this.client
      .from('contact_messages')
      .insert({
        reference_code: input.referenceCode,
        name: input.name,
        phone: input.phone,
        email: input.email,
        organization: input.organization,
        subject: input.subject,
        message: input.message,
        status: 'new',
        dedup_hash: input.dedupHash,
        client_ip_hash: input.clientIpHash,
      })
      .select('*')
      .single();

    if (error || !data) {
      throw new AppError(500, 'DB_ERROR', error?.message || 'Could not save contact message.');
    }
    return mapContact(data);
  }

  async listContactMessages(filters: {
    status?: 'all' | ContactStatus;
    search?: string;
    limit?: number;
    offset?: number;
  }): Promise<{ messages: ContactMessageRecord[]; total: number }> {
    const limit = filters.limit ?? 50;
    const offset = filters.offset ?? 0;

    let query = this.client
      .from('contact_messages')
      .select('*', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (filters.status && filters.status !== 'all') {
      query = query.eq('status', filters.status);
    }
    const cleanSearch = sanitizeSearchTerm(filters.search || '');
    if (cleanSearch) {
      query = query.or(
        `name.ilike.%${cleanSearch}%,phone.ilike.%${cleanSearch}%,reference_code.ilike.%${cleanSearch}%,subject.ilike.%${cleanSearch}%`,
      );
    }

    const { data, error, count } = await query;
    if (error) throw new AppError(500, 'DB_ERROR', error.message);

    return {
      messages: (data || []).map(mapContact),
      total: Number(count ?? 0),
    };
  }

  async updateContactStatus(
    id: string,
    status: ContactStatus,
    adminNotes?: string | null,
  ): Promise<ContactMessageRecord | null> {
    const patch: Record<string, unknown> = { status };
    if (adminNotes !== undefined) {
      patch.admin_notes = adminNotes;
    }

    const { data, error } = await this.client
      .from('contact_messages')
      .update(patch)
      .eq('id', id)
      .select('*')
      .maybeSingle();

    if (error) throw new AppError(500, 'DB_ERROR', error.message);
    return data ? mapContact(data) : null;
  }

  async logActivity(entry: {
    actorAdminId?: string | null;
    actorEmail?: string | null;
    action: string;
    entityType: string;
    entityId?: string | null;
    metadata?: Record<string, unknown>;
    ipHash?: string | null;
  }): Promise<void> {
    try {
      await this.client.from('activity_logs').insert({
        actor_admin_id: entry.actorAdminId ?? null,
        actor_email: entry.actorEmail ?? null,
        action: entry.action,
        entity_type: entry.entityType,
        entity_id: entry.entityId ?? null,
        metadata: entry.metadata ?? {},
        ip_hash: entry.ipHash ?? null,
      });
    } catch {
      // Do not fail primary business action if activity log insert encounters transient issues
    }
  }

  async listActivityLogs(limit = 40): Promise<ActivityLogRecord[]> {
    const { data, error } = await this.client
      .from('activity_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) throw new AppError(500, 'DB_ERROR', error.message);
    return (data || []).map(mapActivity);
  }

  async getDashboardOverview(): Promise<DashboardOverview> {
    const [
      totalEnqRes,
      newEnqRes,
      pendingEnqRes,
      resolvedEnqRes,
      totalProdRes,
      activeProdRes,
      totalContactRes,
      newContactRes,
      recentEnquiriesRes,
      recentActivity,
    ] = await Promise.all([
      this.client.from('customer_enquiries').select('id', { count: 'exact', head: true }),
      this.client.from('customer_enquiries').select('id', { count: 'exact', head: true }).eq('status', 'new'),
      this.client.from('customer_enquiries').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
      this.client
        .from('customer_enquiries')
        .select('id', { count: 'exact', head: true })
        .in('status', ['contacted', 'quoted', 'closed']),
      this.client.from('products').select('id', { count: 'exact', head: true }),
      this.client.from('products').select('id', { count: 'exact', head: true }).eq('is_active', true),
      this.client.from('contact_messages').select('id', { count: 'exact', head: true }),
      this.client.from('contact_messages').select('id', { count: 'exact', head: true }).eq('status', 'new'),
      this.listEnquiries({ limit: 5, offset: 0 }),
      this.listActivityLogs(12),
    ]);

    return {
      totalEnquiries: Number(totalEnqRes.count ?? 0),
      newEnquiries: Number(newEnqRes.count ?? 0),
      pendingEnquiries: Number(pendingEnqRes.count ?? 0),
      resolvedEnquiries: Number(resolvedEnqRes.count ?? 0),
      totalProducts: Number(totalProdRes.count ?? 0),
      activeProducts: Number(activeProdRes.count ?? 0),
      totalContacts: Number(totalContactRes.count ?? 0),
      newContacts: Number(newContactRes.count ?? 0),
      recentEnquiries: recentEnquiriesRes.enquiries,
      recentActivity,
    };
  }
}
