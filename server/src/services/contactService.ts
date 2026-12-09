import { ContactStatus, DatabaseRepository } from '../db/repository.js';
import { AppError } from '../middleware/errorHandler.js';
import { buildContactDedupHash, generateReferenceCode } from '../utils/crypto.js';

export class ContactService {
  constructor(private readonly repo: DatabaseRepository | null) {}

  private assertRepo(): DatabaseRepository {
    if (!this.repo) {
      throw new AppError(
        503,
        'DATABASE_NOT_CONFIGURED',
        'Supabase PostgreSQL is not configured. Contact message could not be saved.',
      );
    }
    return this.repo;
  }

  async submitContact(params: {
    name: string;
    phone: string;
    email: string | null;
    organization: string | null;
    subject: string | null;
    message: string;
    website?: string;
    ipHash: string;
  }) {
    if (params.website && params.website.trim().length > 0) {
      throw new AppError(400, 'SPAM_REJECTED', 'Automated spam submission rejected.');
    }

    const repo = this.assertRepo();
    const dedupHash = buildContactDedupHash({
      phone: params.phone,
      subject: params.subject,
      message: params.message,
    });

    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000).toISOString();
    const duplicate = await repo.findRecentContactByDedupHash(dedupHash, fiveMinutesAgo);
    if (duplicate) {
      throw new AppError(
        409,
        'DUPLICATE_CONTACT',
        `A matching contact message (${duplicate.referenceCode}) was already submitted recently.`,
      );
    }

    const created = await repo.createContactMessage({
      referenceCode: generateReferenceCode('MSG'),
      name: params.name,
      phone: params.phone,
      email: params.email,
      organization: params.organization,
      subject: params.subject,
      message: params.message,
      dedupHash,
      clientIpHash: params.ipHash,
    });

    await repo.logActivity({
      action: 'CONTACT_CREATED',
      entityType: 'contact_messages',
      entityId: created.id,
      metadata: { referenceCode: created.referenceCode },
      ipHash: params.ipHash,
    });

    return created;
  }

  async listContacts(filters: {
    status?: 'all' | ContactStatus;
    search?: string;
    limit?: number;
    offset?: number;
  }) {
    return this.assertRepo().listContactMessages(filters);
  }

  async updateStatus(
    id: string,
    status: ContactStatus,
    adminNotes: string | null | undefined,
    actor: { id: string; email: string; ipHash: string },
  ) {
    const repo = this.assertRepo();
    const updated = await repo.updateContactStatus(id, status, adminNotes);
    if (!updated) {
      throw new AppError(404, 'CONTACT_NOT_FOUND', 'Contact message not found.');
    }

    await repo.logActivity({
      actorAdminId: actor.id,
      actorEmail: actor.email,
      action: 'CONTACT_STATUS_UPDATED',
      entityType: 'contact_messages',
      entityId: updated.id,
      metadata: { referenceCode: updated.referenceCode, status },
      ipHash: actor.ipHash,
    });

    return updated;
  }
}
