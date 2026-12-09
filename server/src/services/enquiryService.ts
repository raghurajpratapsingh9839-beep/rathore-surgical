import { DatabaseRepository, EnquiryStatus } from '../db/repository.js';
import { AppError } from '../middleware/errorHandler.js';
import { buildEnquiryDedupHash, generateReferenceCode } from '../utils/crypto.js';

export class EnquiryService {
  constructor(private readonly repo: DatabaseRepository | null) {}

  private assertRepo(): DatabaseRepository {
    if (!this.repo) {
      throw new AppError(
        503,
        'DATABASE_NOT_CONFIGURED',
        'Supabase PostgreSQL is not configured. Enquiry could not be stored in database.',
      );
    }
    return this.repo;
  }

  async submitEnquiry(params: {
    customerName: string;
    phone: string;
    email: string | null;
    organization: string | null;
    city: string | null;
    message: string | null;
    source: 'website_form' | 'whatsapp_builder' | 'enquiry_drawer';
    items: Array<{
      productId?: string | null;
      productCode?: string | null;
      productName: string;
      specification: string;
      quantity: number;
    }>;
    website?: string;
    ipHash: string;
  }) {
    if (params.website && params.website.trim().length > 0) {
      throw new AppError(400, 'SPAM_REJECTED', 'Automated spam submission rejected.');
    }

    const repo = this.assertRepo();
    const dedupHash = buildEnquiryDedupHash({
      phone: params.phone,
      message: params.message,
      items: params.items,
    });

    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000).toISOString();
    const duplicate = await repo.findRecentEnquiryByDedupHash(dedupHash, fiveMinutesAgo);
    if (duplicate) {
      throw new AppError(
        409,
        'DUPLICATE_ENQUIRY',
        `A matching enquiry (${duplicate.referenceCode}) was already submitted recently. Please wait a few minutes or contact us on WhatsApp.`,
      );
    }

    // Resolve optional product IDs safely without failing on custom/tip items
    const resolvedItems = await Promise.all(
      params.items.map(async (item) => {
        let productId = item.productId ?? null;
        if (!productId && item.productCode) {
          const matched = await repo.findProductByCode(item.productCode);
          if (matched) productId = matched.id;
        }
        return {
          productId,
          productCode: item.productCode ?? null,
          productName: item.productName,
          specification: item.specification,
          quantity: item.quantity,
        };
      }),
    );

    const created = await repo.createEnquiry({
      referenceCode: generateReferenceCode('ENQ'),
      customerName: params.customerName,
      phone: params.phone,
      email: params.email,
      organization: params.organization,
      city: params.city,
      message: params.message,
      source: params.source,
      dedupHash,
      clientIpHash: params.ipHash,
      items: resolvedItems,
    });

    await repo.logActivity({
      action: 'ENQUIRY_CREATED',
      entityType: 'customer_enquiries',
      entityId: created.id,
      metadata: {
        referenceCode: created.referenceCode,
        totalItems: created.totalItems,
        totalQuantity: created.totalQuantity,
      },
      ipHash: params.ipHash,
    });

    return created;
  }

  async listEnquiries(filters: {
    status?: 'all' | EnquiryStatus;
    search?: string;
    limit?: number;
    offset?: number;
  }) {
    return this.assertRepo().listEnquiries(filters);
  }

  async getEnquiryById(id: string) {
    const enquiry = await this.assertRepo().findEnquiryById(id);
    if (!enquiry) {
      throw new AppError(404, 'ENQUIRY_NOT_FOUND', 'Customer enquiry not found.');
    }
    return enquiry;
  }

  async updateStatus(
    id: string,
    status: EnquiryStatus,
    adminNotes: string | null | undefined,
    actor: { id: string; email: string; ipHash: string },
  ) {
    const repo = this.assertRepo();
    const updated = await repo.updateEnquiryStatus(id, status, adminNotes);
    if (!updated) {
      throw new AppError(404, 'ENQUIRY_NOT_FOUND', 'Customer enquiry not found.');
    }

    await repo.logActivity({
      actorAdminId: actor.id,
      actorEmail: actor.email,
      action: 'ENQUIRY_STATUS_UPDATED',
      entityType: 'customer_enquiries',
      entityId: updated.id,
      metadata: { referenceCode: updated.referenceCode, status },
      ipHash: actor.ipHash,
    });

    return updated;
  }
}
