import { z } from 'zod';

export const uuidParamSchema = z.object({
  id: z.string().uuid('Invalid resource ID format.'),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Please provide a valid admin email address.').max(150),
  password: z.string().min(6, 'Password must be at least 6 characters.').max(128),
});

export const productTypeEnum = z.enum(['primary', 'scissors_graspers_tip', 'three_mm_insert']);
export const aspectEnum = z.enum(['portrait', 'landscape']);

const imageUrlValidator = z
  .string()
  .trim()
  .min(1, 'Product image path or URL is required.')
  .max(500)
  .refine(
    (val) => val.startsWith('/assets/') || val.startsWith('/uploads/') || /^https?:\/\//i.test(val),
    'Image URL must start with /assets/, /uploads/, or http(s)://',
  );

const modelUrlValidator = z
  .string()
  .trim()
  .max(500)
  .refine(
    (val) =>
      val === '' ||
      val.startsWith('/models/') ||
      /^https?:\/\//i.test(val),
    'Model URL must start with /models/ or http(s)://',
  )
  .nullable()
  .optional()
  .transform((v) => (v === '' ? null : v ?? null));

export const createProductSchema = z.object({
  code: z
    .string()
    .trim()
    .max(32)
    .nullable()
    .optional()
    .transform((v) => (v === '' ? null : v ?? null)),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9-]+$/, 'Slug may only contain lowercase letters, numbers, and hyphens.')
    .optional(),
  name: z.string().trim().min(2, 'Product name is required.').max(180),
  categoryId: z.string().uuid('Valid categoryId is required.'),
  productType: productTypeEnum.default('primary'),
  size: z.string().trim().min(1, 'Size specification is required.').max(64),
  length: z.string().trim().min(1).max(64).default('—'),
  cataloguePage: z.string().trim().min(1).max(16).default('02'),
  diameterTags: z.array(z.string().trim().min(1).max(24)).default([]),
  imageUrl: imageUrlValidator,
  modelUrl: modelUrlValidator,
  aspect: aspectEnum.default('landscape'),
  observedMarkings: z.array(z.string().trim().min(1).max(64)).default([]),
  visualOverview: z.string().trim().min(3, 'Overview is required.').max(1200),
  isActive: z.boolean().default(true),
  sortOrder: z.coerce.number().int().min(0).max(10000).default(50),
});

export const updateProductSchema = createProductSchema.partial();

export const enquiryItemInputSchema = z.object({
  productId: z.string().uuid().nullable().optional(),
  productCode: z.string().trim().max(32).nullable().optional(),
  productName: z.string().trim().min(1, 'Product name is required.').max(180),
  specification: z.string().trim().min(1, 'Specification is required.').max(240),
  quantity: z.coerce.number().int().min(1, 'Quantity must be at least 1.').max(10000),
});

export const createEnquirySchema = z.object({
  customerName: z.string().trim().min(2, 'Please enter your name (min 2 characters).').max(120),
  phone: z
    .string()
    .trim()
    .min(7, 'Please enter a valid contact phone number.')
    .max(30)
    .regex(/^[+\d\s()-]{7,30}$/, 'Phone number contains invalid characters.'),
  email: z
    .string()
    .trim()
    .email('Please provide a valid email address.')
    .max(150)
    .optional()
    .or(z.literal(''))
    .transform((v) => (v === '' ? null : v ?? null)),
  organization: z
    .string()
    .trim()
    .max(160)
    .optional()
    .transform((v) => (v === '' ? null : v ?? null)),
  city: z
    .string()
    .trim()
    .max(120)
    .optional()
    .transform((v) => (v === '' ? null : v ?? null)),
  message: z
    .string()
    .trim()
    .max(3000)
    .optional()
    .transform((v) => (v === '' ? null : v ?? null)),
  source: z.enum(['website_form', 'whatsapp_builder', 'enquiry_drawer']).default('website_form'),
  items: z.array(enquiryItemInputSchema).min(1, 'Please include at least one product or insert.').max(50),
  website: z.string().max(200).optional(), // Hidden honeypot field (must remain empty)
});

export const enquiryStatusEnum = z.enum(['new', 'pending', 'contacted', 'quoted', 'closed', 'spam']);

export const updateEnquiryStatusSchema = z.object({
  status: enquiryStatusEnum,
  adminNotes: z
    .string()
    .trim()
    .max(2000)
    .nullable()
    .optional(),
});

export const enquiryQuerySchema = z.object({
  status: z.enum(['all', 'new', 'pending', 'contacted', 'quoted', 'closed', 'spam']).default('all'),
  search: z.string().trim().max(120).optional().default(''),
  limit: z.coerce.number().int().min(1).max(200).default(50),
  offset: z.coerce.number().int().min(0).default(0),
});

export const createContactSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name (min 2 characters).').max(120),
  phone: z
    .string()
    .trim()
    .min(7, 'Please enter a valid contact phone number.')
    .max(30)
    .regex(/^[+\d\s()-]{7,30}$/, 'Phone number contains invalid characters.'),
  email: z
    .string()
    .trim()
    .email('Please provide a valid email address.')
    .max(150)
    .optional()
    .or(z.literal(''))
    .transform((v) => (v === '' ? null : v ?? null)),
  organization: z
    .string()
    .trim()
    .max(160)
    .optional()
    .transform((v) => (v === '' ? null : v ?? null)),
  subject: z
    .string()
    .trim()
    .max(180)
    .optional()
    .transform((v) => (v === '' ? null : v ?? null)),
  message: z.string().trim().min(5, 'Please enter a message (min 5 characters).').max(3000),
  website: z.string().max(200).optional(), // Honeypot
});

export const contactStatusEnum = z.enum(['new', 'read', 'replied', 'archived']);

export const updateContactStatusSchema = z.object({
  status: contactStatusEnum,
  adminNotes: z
    .string()
    .trim()
    .max(2000)
    .nullable()
    .optional(),
});

export const contactQuerySchema = z.object({
  status: z.enum(['all', 'new', 'read', 'replied', 'archived']).default('all'),
  search: z.string().trim().max(120).optional().default(''),
  limit: z.coerce.number().int().min(1).max(200).default(50),
  offset: z.coerce.number().int().min(0).default(0),
});

export const productsQuerySchema = z.object({
  type: z.enum(['all', 'primary', 'scissors_graspers_tip', 'three_mm_insert']).default('all'),
  includeInactive: z
    .string()
    .optional()
    .transform((v) => v === 'true'),
  search: z.string().trim().max(120).optional().default(''),
});
