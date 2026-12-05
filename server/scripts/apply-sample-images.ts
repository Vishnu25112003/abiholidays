// One-off helper: swap the old random placeholder images in an existing database
// for the sample photos in client/public/samples. Only touches picsum.photos URLs.
// Run with: npx tsx scripts/apply-sample-images.ts
import { prisma } from '../src/config/prisma.js';
import { sampleImages } from '../src/config/sampleImages.js';
import type { Prisma } from '../src/generated/prisma/client.js';

const isPlaceholder = (url: string | null | undefined) => !!url && url.includes('picsum.photos');

async function main() {
  for (const pkg of await prisma.package.findMany({
    include: { images: { orderBy: { sortOrder: 'asc' } } },
  })) {
    const photos = sampleImages.packages[pkg.slug];
    if (!photos) continue;
    if (isPlaceholder(pkg.bannerImage)) {
      await prisma.package.update({ where: { id: pkg.id }, data: { bannerImage: photos[0] } });
    }
    for (const [i, image] of pkg.images.entries()) {
      if (isPlaceholder(image.url) && photos[i]) {
        await prisma.packageImage.update({ where: { id: image.id }, data: { url: photos[i] } });
      }
    }
  }
  for (const tour of await prisma.tour.findMany()) {
    if (isPlaceholder(tour.image) && sampleImages.tours[tour.slug]) {
      await prisma.tour.update({ where: { id: tour.id }, data: { image: sampleImages.tours[tour.slug] } });
    }
  }
  for (const v of await prisma.vehicle.findMany({ include: { images: true } })) {
    for (const image of v.images) {
      if (isPlaceholder(image.url) && sampleImages.vehicles[v.slug]) {
        await prisma.vehicleImage.update({
          where: { id: image.id },
          data: { url: sampleImages.vehicles[v.slug] },
        });
      }
    }
  }
  const fix: Record<string, [string, string | null]> = {
    hero: ['backgroundImage', sampleImages.hero],
    about: ['image', sampleImages.about],
    founder: ['photo', null],
  };
  for (const [key, [field, value]] of Object.entries(fix)) {
    const row = await prisma.siteSetting.findUnique({ where: { key } });
    const data = (row?.value ?? {}) as Record<string, unknown>;
    if (row && isPlaceholder(data[field] as string)) {
      const next = { ...data, [field]: value } as Prisma.InputJsonValue;
      await prisma.siteSetting.update({ where: { key }, data: { value: next } });
    }
  }
  console.log('Sample images applied.');
}

main().finally(() => prisma.$disconnect());
