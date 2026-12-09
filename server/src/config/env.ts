import path from 'node:path';
import dotenv from 'dotenv';
import { z } from 'zod';

// Load root .env if present (without overriding explicit process.env)
dotenv.config({ path: path.resolve(process.cwd(), '../.env') });
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const EnvSchema = z.object({
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  CORS_ORIGIN: z.string().default('http://localhost:5173'),
  SERVE_FRONTEND: z
    .string()
    .optional()
    .transform((v) => v === 'true'),
  SUPABASE_URL: z.string().url().optional().or(z.literal('')),
  SUPABASE_SERVICE_ROLE_KEY: z.string().optional().or(z.literal('')),
  SUPABASE_STORAGE_BUCKET: z.string().default('product-images'),
  JWT_SECRET: z.string().optional().or(z.literal('')),
  JWT_EXPIRES_IN: z.string().default('8h'),
  COOKIE_NAME: z.string().default('rs_admin_token'),
  ADMIN_EMAIL: z.string().email().optional().or(z.literal('')),
  ADMIN_FULL_NAME: z.string().optional().or(z.literal('')),
  ADMIN_PASSWORD: z.string().optional().or(z.literal('')),
});

export interface AppConfig {
  port: number;
  nodeEnv: 'development' | 'production' | 'test';
  corsOrigins: string[];
  serveFrontend: boolean;
  supabaseUrl: string | null;
  supabaseServiceRoleKey: string | null;
  supabaseStorageBucket: string;
  jwtSecret: string | null;
  jwtExpiresIn: string;
  cookieName: string;
  adminSeed: {
    email: string | null;
    fullName: string;
    password: string | null;
  };
  isSupabaseConfigured: boolean;
}

export function loadConfig(overrides: Partial<NodeJS.ProcessEnv> = {}): AppConfig {
  const merged = { ...process.env, ...overrides };
  const parsed = EnvSchema.safeParse(merged);
  if (!parsed.success) {
    const issues = parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ');
    throw new Error(`Invalid environment configuration: ${issues}`);
  }

  const data = parsed.data;
  const supabaseUrl = data.SUPABASE_URL?.trim() || null;
  const supabaseServiceRoleKey = data.SUPABASE_SERVICE_ROLE_KEY?.trim() || null;
  const jwtSecret = data.JWT_SECRET?.trim() || null;

  return {
    port: data.PORT,
    nodeEnv: data.NODE_ENV,
    corsOrigins: data.CORS_ORIGIN.split(',')
      .map((s) => s.trim())
      .filter(Boolean),
    serveFrontend: Boolean(data.SERVE_FRONTEND),
    supabaseUrl,
    supabaseServiceRoleKey,
    supabaseStorageBucket: data.SUPABASE_STORAGE_BUCKET,
    jwtSecret,
    jwtExpiresIn: data.JWT_EXPIRES_IN,
    cookieName: data.COOKIE_NAME,
    adminSeed: {
      email: data.ADMIN_EMAIL?.trim() || null,
      fullName: data.ADMIN_FULL_NAME?.trim() || 'Kalpnath Singh',
      password: data.ADMIN_PASSWORD?.trim() || null,
    },
    isSupabaseConfigured: Boolean(supabaseUrl && supabaseServiceRoleKey),
  };
}
