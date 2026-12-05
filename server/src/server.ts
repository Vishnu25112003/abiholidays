import { app } from './app.js';
import { env } from './config/env.js';
import { isCloudinaryConfigured } from './config/cloudinary.js';
import { prisma } from './config/prisma.js';
import { startExchangeRateJob } from './jobs/exchangeRates.job.js';

const server = app.listen(env.PORT, () => {
  console.log(`ABI Holidays running on http://localhost:${env.PORT}`);
  // Host only – never log the full connection string (it contains the password).
  console.log(`Database: ${new URL(env.DATABASE_URL).hostname}`);
  if (!isCloudinaryConfigured) {
    console.warn('Cloudinary keys are not set – image upload is disabled until they are added to .env');
  }
});

if (env.NODE_ENV !== 'test') startExchangeRateJob();

const shutdown = async () => {
  server.close();
  await prisma.$disconnect();
  process.exit(0);
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
