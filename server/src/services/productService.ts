import { CreateProductInput, DatabaseRepository, ProductType, UpdateProductInput } from '../db/repository.js';
import { AppError } from '../middleware/errorHandler.js';

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 100);
}

export class ProductService {
  constructor(private readonly repo: DatabaseRepository | null) {}

  private assertRepo(): DatabaseRepository {
    if (!this.repo) {
      throw new AppError(
        503,
        'DATABASE_NOT_CONFIGURED',
        'Supabase PostgreSQL is not configured. Configure SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.',
      );
    }
    return this.repo;
  }

  async listCategories() {
    return this.assertRepo().listCategories();
  }

  async listProducts(filters: {
    type?: 'all' | ProductType;
    includeInactive?: boolean;
    search?: string;
  }) {
    return this.assertRepo().listProducts(filters);
  }

  async getProductById(id: string) {
    const product = await this.assertRepo().findProductById(id);
    if (!product) {
      throw new AppError(404, 'PRODUCT_NOT_FOUND', 'Requested product could not be found.');
    }
    return product;
  }

  async createProduct(
    input: Omit<CreateProductInput, 'slug'> & { slug?: string },
    actor: { id: string; email: string; ipHash: string },
  ) {
    const repo = this.assertRepo();
    const baseSlug = input.slug || slugify(input.code ? `${input.code}-${input.name}` : input.name);
    const created = await repo.createProduct({
      ...input,
      slug: baseSlug,
    });

    await repo.logActivity({
      actorAdminId: actor.id,
      actorEmail: actor.email,
      action: 'PRODUCT_CREATED',
      entityType: 'products',
      entityId: created.id,
      metadata: { code: created.code, name: created.name },
      ipHash: actor.ipHash,
    });

    return created;
  }

  async updateProduct(
    id: string,
    input: UpdateProductInput,
    actor: { id: string; email: string; ipHash: string },
  ) {
    const repo = this.assertRepo();
    const updated = await repo.updateProduct(id, input);
    if (!updated) {
      throw new AppError(404, 'PRODUCT_NOT_FOUND', 'Product not found.');
    }

    await repo.logActivity({
      actorAdminId: actor.id,
      actorEmail: actor.email,
      action: 'PRODUCT_UPDATED',
      entityType: 'products',
      entityId: updated.id,
      metadata: { code: updated.code, name: updated.name, fields: Object.keys(input) },
      ipHash: actor.ipHash,
    });

    return updated;
  }

  async deleteProduct(id: string, actor: { id: string; email: string; ipHash: string }) {
    const repo = this.assertRepo();
    const existing = await repo.findProductById(id);
    if (!existing) {
      throw new AppError(404, 'PRODUCT_NOT_FOUND', 'Product not found.');
    }

    const deleted = await repo.deleteProduct(id);
    if (!deleted) {
      throw new AppError(404, 'PRODUCT_NOT_FOUND', 'Product could not be deleted.');
    }

    await repo.logActivity({
      actorAdminId: actor.id,
      actorEmail: actor.email,
      action: 'PRODUCT_DELETED',
      entityType: 'products',
      entityId: id,
      metadata: { code: existing.code, name: existing.name },
      ipHash: actor.ipHash,
    });
  }

  async uploadImage(
    file: { originalname: string; mimetype: string; buffer: Buffer; size: number },
    actor: { id: string; email: string; ipHash: string },
  ) {
    const repo = this.assertRepo();
    const allowedMimes = ['image/png', 'image/jpeg', 'image/webp'];
    if (!allowedMimes.includes(file.mimetype)) {
      throw new AppError(400, 'INVALID_IMAGE_TYPE', 'Only PNG, JPEG, and WebP images are permitted.');
    }
    if (file.size > 5 * 1024 * 1024) {
      throw new AppError(400, 'IMAGE_TOO_LARGE', 'Image size must not exceed 5 MB.');
    }

    const url = await repo.uploadProductImage({
      fileName: file.originalname,
      mimeType: file.mimetype,
      buffer: file.buffer,
    });

    await repo.logActivity({
      actorAdminId: actor.id,
      actorEmail: actor.email,
      action: 'PRODUCT_IMAGE_UPLOADED',
      entityType: 'storage',
      metadata: { url, size: file.size, mimeType: file.mimetype },
      ipHash: actor.ipHash,
    });

    return url;
  }
}
