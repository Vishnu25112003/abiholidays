import './loadEnv.js';
import { z } from 'zod';

// Validates environment variables once at startup so a missing value fails fast.
const schema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().default(5000),
  // Proxies in front of the app: 1 behind Render; 2 when the website on Vercel forwards /api to Render.
  TRUST_PROXY: z.coerce.number().int().min(0).default(1),
  CLIENT_URL: z.string().url().default('http://localhost:5173'),
  // Public address of the website, used in the sitemap (no trailing slash)
  SITE_URL: z.string().url().default('https://abiholidays.in'),
  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),
  JWT_SECRET: z.string().min(32, 'JWT_SECRET must be at least 32 characters'),
  JWT_EXPIRES_IN: z.string().default('7d'),
  // HTTPS-only admin cookie. Defaults to on in production; set "false" only to test production over plain http.
  COOKIE_SECURE: z.enum(['true', 'false']).optional(),
  // Folder with the built website (client/dist). Defaults to ../client/dist next to the server folder.
  CLIENT_DIST: z.string().optional(),

  // Cloudinary (needed from Phase 2)
  CLOUDINARY_CLOUD_NAME: z.string().optional(),
  CLOUDINARY_API_KEY: z.string().optional(),
  CLOUDINARY_API_SECRET: z.string().optional(),

  // Exchange rates (Phase 2)
  EXCHANGE_RATE_API_URL: z.string().url().default('https://open.er-api.com/v6/latest'),

  // First admin account, used by the seed script (Phase 1)
  ADMIN_NAME: z.string().default('Admin'),
  ADMIN_EMAIL: z.string().email().optional(),
  ADMIN_PASSWORD: z.string().optional(),
});

const parsed = schema.safeParse(process.env);

if (!parsed.success) {
  console.error('Invalid environment variables:');
  for (const issue of parsed.error.issues) {
    console.error(`  - ${issue.path.join('.')}: ${issue.message}`);
  }
  process.exit(1);
}

export const env = parsed.data;
export const isProd = env.NODE_ENV === 'production';
export const secureCookies = env.COOKIE_SECURE ? env.COOKIE_SECURE === 'true' : isProd;
