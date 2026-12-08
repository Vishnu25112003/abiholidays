// Adds the sample India / International destinations and their sample packages to an
// existing database, then links existing packages to destinations by country name.
// Add-only and safe to run more than once: nothing that exists is overwritten or deleted.
// Run with: npm run db:seed:demo
import { linkPackageDestinations, seedDemoDestinations } from '../prisma/demoDestinations.js';
import { prisma } from '../src/config/prisma.js';

async function main() {
  console.log('Linking existing packages to destinations…');
  const links = await linkPackageDestinations(prisma);
  console.log('Adding sample destinations and packages…');
  const demo = await seedDemoDestinations(prisma);
  console.log('Done:', { ...links, ...demo });
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
