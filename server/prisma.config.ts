import './src/config/loadEnv.js';
import { defineConfig, env } from 'prisma/config';

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'tsx prisma/seed.ts',
  },
  datasource: {
    // Migrations need a direct connection; Neon's pooled URL (DATABASE_URL) is used by the running app.
    url: process.env.DATABASE_URL_UNPOOLED || env('DATABASE_URL'),
  },
});
