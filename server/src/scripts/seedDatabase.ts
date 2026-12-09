import bcrypt from 'bcryptjs';
import { loadConfig } from '../config/env.js';
import { createSupabaseServiceClient } from '../db/supabaseClient.js';
import { SEED_CATEGORIES, SEED_PRODUCTS } from '../utils/catalogueSeedData.js';

async function main() {
  const config = loadConfig();
  const client = createSupabaseServiceClient(config);

  if (!client) {
    console.error(
      'Cannot run seed: SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are missing from .env.',
    );
    process.exit(1);
  }

  console.log('1. Seeding product categories...');
  for (const cat of SEED_CATEGORIES) {
    const { error } = await client.from('product_categories').upsert(
      {
        slug: cat.slug,
        name: cat.name,
        description: cat.description,
        display_order: cat.displayOrder,
      },
      { onConflict: 'slug' },
    );
    if (error) throw error;
  }

  const { data: catRows, error: catListErr } = await client
    .from('product_categories')
    .select('id, slug');
  if (catListErr) throw catListErr;

  const categoryBySlug = new Map<string, string>(
    (catRows || []).map((c: { id: string; slug: string }) => [c.slug, c.id]),
  );

  console.log('2. Seeding primary catalogue products (RS-01..RS-10) and 3 mm inserts...');
  for (const prod of SEED_PRODUCTS) {
    const categoryId = categoryBySlug.get(prod.categorySlug);
    if (!categoryId) {
      throw new Error(`Missing category for slug ${prod.categorySlug}`);
    }

    const { error } = await client.from('products').upsert(
      {
        code: prod.code,
        slug: prod.slug,
        name: prod.name,
        category_id: categoryId,
        product_type: prod.productType,
        size: prod.size,
        length: prod.length,
        catalogue_page: prod.cataloguePage,
        diameter_tags: prod.diameterTags,
        image_url: prod.imageUrl,
        model_url: prod.modelUrl,
        aspect: prod.aspect,
        observed_markings: prod.observedMarkings,
        visual_overview: prod.visualOverview,
        is_active: true,
        sort_order: prod.sortOrder,
      },
      { onConflict: 'slug' },
    );
    if (error) throw error;
  }

  if (config.adminSeed.email && config.adminSeed.password) {
    console.log(`3. Seeding initial admin user (${config.adminSeed.email})...`);
    const passwordHash = await bcrypt.hash(config.adminSeed.password, 12);
    const { error } = await client.from('admin_users').upsert(
      {
        email: config.adminSeed.email.toLowerCase(),
        full_name: config.adminSeed.fullName,
        password_hash: passwordHash,
        role: 'super_admin',
        is_active: true,
      },
      { onConflict: 'email' },
    );
    if (error) throw error;
  } else {
    console.warn(
      '3. Skipped admin user seed because ADMIN_EMAIL or ADMIN_PASSWORD is not set in .env.',
    );
  }

  console.log('Seed completed cleanly.');
}

main().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
